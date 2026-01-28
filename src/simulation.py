import numpy as np
from scipy.integrate import odeint

class RumorSimulation:
    def __init__(self):
        pass

    def get_parameters(self, severity_score):
        if severity_score == 5:
           return 5, 1
        elif severity_score == 4:
           return 4, 1
        elif severity_score == 3:
           return 3, 1
        elif severity_score == 2:
           return 2, 1
        elif severity_score == 1:
           return 1, 1
        else:
           return 0, 0

    def deriv(self, y, t, N, beta, gamma):
        S, I, R = y
        dSdt = -beta * S * I / N
        dIdt = beta * S * I / N - gamma * I
        dRdt = gamma * I
        return dSdt, dIdt, dRdt

    def run(self, severity_score, population=1000):
        
        beta, gamma = self.get_parameters(severity_score)
        
        t = np.linspace(0, 50, 50) 
        y0 = (population - 1, 1, 0) 
        
        ret = odeint(self.deriv, y0, t, args=(population, beta, gamma))
        S, I, R = ret.T

        simulation_data = {
            "time": t.tolist(),
            "susceptible": S.tolist(),
            "infected": I.tolist(),
            "recovered": R.tolist(),
            "peak_infection": round(max(I)),
            "time_to_peak": float(t[np.argmax(I)])
        }
        
        return simulation_data