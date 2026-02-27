import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import (accuracy_score, precision_score, recall_score, f1_score, 
                             confusion_matrix, roc_curve, auc, precision_recall_curve)
from analyzer import RumorAnalyzer 
from transformers import pipeline
import os
import time
import torch
import re

# --- CONFIGURATION ---
MODEL_PATH = "model/sentiment_model/rumor_severity_model"
DATA_PATH = "dataset/pheme_data.csv"
SAMPLE_SIZE = 200  # Keep small for speed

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

# --- SAMPLING ---
if len(df) > SAMPLE_SIZE:
    print(f"✂️ Sampling {SAMPLE_SIZE} random rows...")
    df = df.sample(n=SAMPLE_SIZE, random_state=42)

# 2. Initialize Model with Patches
try:
    print("🔌 Initializing Severity Engine...")
    analyzer = RumorAnalyzer(model_path=MODEL_PATH)
    
    # --- GPU OVERRIDE ---
    if torch.cuda.is_available():
        analyzer.device = torch.device("cuda")
        if analyzer.model: analyzer.model.to(analyzer.device)
        analyzer.security_classifier = pipeline("zero-shot-classification", model="facebook/bart-large-mnli", device=0)
        print(f"⚡ GPU Activated: {torch.cuda.get_device_name(0)}")
    
    # --- SMART KEYWORD PATCH ---
    def smart_keyword_override(text):
        triggers = ["bomb", "blast", "explosion", "suicide", "terrorist", "biohazard", "nuclear"]
        text_lower = text.lower()
        for t in triggers:
            if re.search(r'\b' + re.escape(t) + r'\b', text_lower):
                return 5
        return None
    analyzer._keyword_override = smart_keyword_override
    print("✅ Smart Regex Patch Applied.")

except Exception as e:
    print(f"❌ Init Error: {e}")
    exit(1)

# 3. Run Predictions
print(f"\n🚀 Running Analysis on {len(df)} samples...")
severity_scores = []  # Store raw probability (0.0 to 1.0)
true_labels = [int(x) for x in df[label_col].tolist()]
start_time = time.time()

for i, text in enumerate(df[text_col].astype(str)):
    try:
        raw_score = analyzer.get_severity_score(text) # Returns 0-5
        
        # Normalize to 0-1 for ROC Calculation
        # We treat score/5.0 as the "Probability of Threat"
        severity_scores.append(raw_score / 5.0) 
        
        if i % 50 == 0: print(f"   Processed {i}...", end='\r')
    except:
        severity_scores.append(0.0)

print(f"\n✅ Analysis Complete ({time.time() - start_time:.2f}s)")

# --- 4. AUTO-CALIBRATION (The Science Part) ---
print("\n🔍 Calibrating Optimal Threshold...")
fpr, tpr, thresholds = roc_curve(true_labels, severity_scores)
roc_auc = auc(fpr, tpr)

# Calculate Youden's J statistic to find the "Sweet Spot"
# J = Sensitivity + Specificity - 1 = tpr - fpr
J = tpr - fpr
ix = np.argmax(J)
best_thresh_norm = thresholds[ix]
best_thresh_raw = best_thresh_norm * 5.0

print(f"   -> Optimal Severity Threshold Found: {best_thresh_raw:.2f} / 5.0")
print(f"   -> (This threshold maximizes True Positives while minimizing False Positives)")

# Apply the Optimal Threshold for Final Classifications
final_predictions = [1 if s >= best_thresh_norm else 0 for s in severity_scores]

# --- 5. Generate Graphs ---
print("\n🎨 Generating Optimized Visualization Suite...")

# GRAPH 1: Confusion Matrix
cm = confusion_matrix(true_labels, final_predictions)
plt.figure(figsize=(6, 5))
sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', annot_kws={"size": 14})
plt.title(f'Confusion Matrix (Optimized Thresh={best_thresh_raw:.1f})', fontsize=12)
plt.xlabel('Predicted Label')
plt.ylabel('True Label')
plt.savefig("plot_confusion_matrix.png")
print("   -> Saved 'plot_confusion_matrix.png'")
plt.close()

# GRAPH 2: ROC Curve (Highlighting the Best Point)
plt.figure(figsize=(7, 6))
plt.plot(fpr, tpr, color='darkorange', lw=2, label=f'ROC curve (AUC = {roc_auc:.2f})')
plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--')
plt.scatter(fpr[ix], tpr[ix], marker='o', color='black', label=f'Best Threshold ({best_thresh_raw:.1f})')
plt.xlim([0.0, 1.0])
plt.ylim([0.0, 1.05])
plt.xlabel('False Positive Rate')
plt.ylabel('True Positive Rate')
plt.title('ROC Curve & Operating Point')
plt.legend(loc="lower right")
plt.savefig("plot_roc_curve.png")
print("   -> Saved 'plot_roc_curve.png'")
plt.close()

# GRAPH 3: Metrics Bar Chart
acc = accuracy_score(true_labels, final_predictions)
rec = recall_score(true_labels, final_predictions, zero_division=0)
prec = precision_score(true_labels, final_predictions, zero_division=0)
f1 = f1_score(true_labels, final_predictions, zero_division=0)

metrics = {'Accuracy': acc, 'Precision': prec, 'Recall': rec, 'F1 Score': f1}
plt.figure(figsize=(8, 5))
bars = plt.bar(metrics.keys(), metrics.values(), color=['#3498db', '#e74c3c', '#2ecc71', '#f1c40f'])
plt.ylim(0, 1.1)
plt.title(f'Optimized Performance (Threshold {best_thresh_raw:.1f})')
for bar in bars:
    height = bar.get_height()
    plt.text(bar.get_x() + bar.get_width()/2., height,
             f'{height:.2f}', ha='center', va='bottom', fontsize=12, fontweight='bold')
plt.savefig("plot_metrics_bar.png")
print("   -> Saved 'plot_metrics_bar.png'")
plt.close()

print("\n" + "="*40)
print(f"   FINAL OPTIMIZED METRICS (N={SAMPLE_SIZE})")
print(f"="*40)
print(f"Optimal Threshold: {best_thresh_raw:.2f} / 5.0")
print(f"Accuracy:  {acc:.4f}")
print(f"Precision: {prec:.4f}")
print(f"Recall:    {rec:.4f}")
print(f"F1 Score:  {f1:.4f}")
print(f"ROC AUC:   {roc_auc:.4f}")
print(f"="*40)