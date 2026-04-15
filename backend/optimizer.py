import pulp, pandas as pd

def optimize_team(df, budget, formation):
    # formation = {'GK':1,'DEF':4,'MID':4,'FWD':2}
    prob = pulp.LpProblem("TeamOptimizer", pulp.LpMaximize)
    n = len(df)
    x = [pulp.LpVariable(f"x{i}", cat="Binary") for i in range(n)]

    # Objective: maximize total predicted rating
    prob += pulp.lpSum(df['pred_rating'][i] * x[i] for i in range(n))

    # Budget constraint
    prob += pulp.lpSum(df['salary'][i] * x[i] for i in range(n)) <= budget

    # Positional constraints
    for pos, count in formation.items():
        idx = df.index[df['position'] == pos].tolist()
        prob += pulp.lpSum(x[i] for i in idx) == count

    prob.solve(pulp.PULP_CBC_CMD(msg=0))

    selected = [i for i in range(n) if x[i].value() == 1]
    return df.iloc[selected]