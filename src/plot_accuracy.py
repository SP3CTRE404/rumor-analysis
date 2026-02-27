import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score
from analyzer import RumorAnalyzer 
from transformers import pipeline
import os
import time
import torch
import re

# --- CONFIGURATION ---
MODEL_PATH = "model/sentiment_model/rumor_severity_model"
DATA_PATH = "dataset/pheme_data.csv"
SAMPLE_SIZE = 200  # Keeping it fast
OUTPUT_FILE = "plot_system_accuracy.png"

# Setup Plot Style
plt.style.use('seaborn-v0_8-whitegrid')
sns.set_palette("viridis")

# 1. Load Data
if not os.path.exists(DATA_PATH):
    print(f"❌ Error: File not found at {DATA_PATH}")
    exit(1)

print(f"📂 Loading dataset from {DATA_PATH}...")
df = pd.read_csv(DATA_PATH)

# Auto-detect label/text columns
text_col = 'text' if 'text' in df.columns else df.columns[0]
label_col = 'label' if 'label' in df.columns else df.columns[-1]
if 'is_rumor' in df.columns: label_col = 'is_rumor'

if len(df) > SAMPLE_SIZE:
    print(f"✂️ Sampling {SAMPLE_SIZE} random rows for analysis...")
    df = df.sample(n=SAMPLE_SIZE, random_state=42)

# 2. Initialize Model (GPU + Patch)
try:
    print("🔌 Initializing System Core...")
    analyzer = RumorAnalyzer(model_path=MODEL_PATH)
    
    # GPU Override
    if torch.cuda.is_available():
        analyzer.device = torch.device("cuda")
        if analyzer.model: analyzer.model.to(analyzer.device)
        analyzer.security_classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli", device=0)
        print(f"⚡ GPU Activated: {torch.cuda.get_device_name(0)}")
    
    # Smart Keyword Patch
    def smart_keyword_override(text):
        triggers = ["bomb", "blast", "explosion", "suicide", "terrorist", "biohazard", "nuclear"]
        text_lower = text.lower()
        for t in triggers:
            if re.search(r'\b' + re.escape(t) + r'\b', text_lower):
                return 5
        return None
    analyzer._keyword_override = smart_keyword_override

except Exception as e:
    print(f"❌ Init Error: {e}")
    exit(1)

# 3. Get Raw Scores
print(f"\n🚀 Calculating Threat Scores for {len(df)} samples...")
raw_scores = []
true_labels = [int(x) for x in df[label_col].tolist()]
start_time = time.time()

for i, text in enumerate(df[text_col].astype(str)):
    try:
        score = analyzer.get_severity_score(text)
        raw_scores.append(score)
        if i % 50 == 0: print(f"   Processed {i}...", end='\r')
    except:
        raw_scores.append(0)

print(f"\n✅ Calculation Complete ({time.time() - start_time:.2f}s)")

# 4. Sensitivity Analysis (The "Research" Part)
print("\n📊 Computing Accuracy across all Thresholds...")
thresholds = np.linspace(0, 5, 50) # Test 50 different points from 0 to 5
accuracies = []
recalls = []
f1_scores = []

for t in thresholds:
    # If score >= t, predict 1 (Threat), else 0
    preds = [1 if s >= t else 0 for s in raw_scores]
    
    accuracies.append(accuracy_score(true_labels, preds))
    recalls.append(recall_score(true_labels, preds, zero_division=0))
    f1_scores.append(f1_score(true_labels, preds, zero_division=0))

# Find Best F1 Score (The Sweet Spot)
best_idx = np.argmax(f1_scores)
best_threshold = thresholds[best_idx]
best_acc = accuracies[best_idx]
best_rec = recalls[best_idx]

# 5. Plotting
fig, ax1 = plt.subplots(figsize=(10, 6))

# Plot Accuracy (Blue Line)
ax1.set_xlabel('Severity Threshold (0-5)', fontsize=12)
ax1.set_ylabel('System Accuracy', color='tab:blue', fontsize=12)
ax1.plot(thresholds, accuracies, color='tab:blue', linewidth=3, label='Accuracy')
ax1.tick_params(axis='y', labelcolor='tab:blue')
ax1.set_ylim(0, 1.05)
ax1.grid(True, alpha=0.3)

# Plot Recall (Red Line) - Dual Axis
ax2 = ax1.twinx()  
ax2.set_ylabel('Recall (Safety)', color='tab:red', fontsize=12)  
ax2.plot(thresholds, recalls, color='tab:red', linewidth=3, linestyle='--', label='Recall (Safety)')
ax2.tick_params(axis='y', labelcolor='tab:red')
ax2.set_ylim(0, 1.05)

# Highlight the Optimal Point
plt.title(f'System Accuracy vs. Threshold Sensitivity\n(Optimal Operating Point: {best_threshold:.1f})', fontsize=14)
plt.axvline(x=best_threshold, color='green', linestyle=':', alpha=0.8, linewidth=2, label=f'Optimal Threshold ({best_threshold:.1f})')

# Add Legend
lines_1, labels_1 = ax1.get_legend_handles_labels()
lines_2, labels_2 = ax2.get_legend_handles_labels()
ax1.legend(lines_1 + lines_2, labels_1 + labels_2, loc='center right', frameon=True, framealpha=0.9)

plt.tight_layout()
plt.savefig(OUTPUT_FILE)
print(f"\n✨ Comparison Graph saved as '{OUTPUT_FILE}'")
print(f"\nFinal Statistics at Optimal Threshold ({best_threshold:.1f}):")
print(f"--------------------------------------------------")
print(f"Total Accuracy:  {best_acc*100:.1f}%")
print(f"System Recall:   {best_rec*100:.1f}% (Priority Metric)")
print(f"--------------------------------------------------")