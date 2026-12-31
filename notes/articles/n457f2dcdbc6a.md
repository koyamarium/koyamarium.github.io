# Pythonコード：1D ADER-DG ミニマム実装と結果プロット

- 公開名：KoYM / koyamarium
- 公開日：2026-01-15T16:12:17.000+09:00
- 取得日：2026-12-31T02:09:34.234700+00:00
- 元のnote：https://note.com/hr_koyama/n/n457f2dcdbc6a
- テーマ（仮分類）：科学・計算・開発

---

```
import numpy as np
import matplotlib.pyplot as plt
from scipy.interpolate import lagrange

# ==============================================================================
# 1. 設定 & GLL基底関数の準備
# ==============================================================================
N = 3  # 次数
NELEM = 16
X_L, X_R = 0.0, 2.0
A_SPD = 1.0
T_FINAL = 0.5
CFL = 0.1 # 安定重視で0.1に設定（修正版なら0.3-0.5でも動きます）

# N=3 の GLL点 ([-1, 1]区間) とウェイト
nodes_ref = np.array([-1.0, -0.4472136, 0.4472136, 1.0])
weights_ref = np.array([1/6, 5/6, 5/6, 1/6])

# 微分行列 D_ref の作成 (Lagrange多項式の微分)
D_ref = np.zeros((N + 1, N + 1))
for j in range(N + 1):
    y = np.zeros(N + 1)
    y[j] = 1.0
    poly = lagrange(nodes_ref, y)
    der = poly.deriv()
    D_ref[:, j] = der(nodes_ref)

# メッシュ生成
dx = (X_R - X_L) / NELEM
x_coords = np.zeros((NELEM, N + 1))
for i in range(NELEM):
    x_center = X_L + (i + 0.5) * dx
    x_coords[i, :] = x_center + 0.5 * dx * nodes_ref

# メトリック
jac = 0.5 * dx        # d(x)/d(xi)
dxi_dx = 1.0 / jac    # d(xi)/d(x)

# ==============================================================================
# 2. ADER-DG Core (Strong Form DG-SEM)
# ==============================================================================
def get_initial_condition(x):
    return np.exp(-100 * (x - 0.5)**2)

def aderdg_step_strong(u_curr, dt):
    """
    Strong Form ADER-DG update.
    du/dt = - df/dx + Lift * (f_num - f_bnd)
    """
    u_next = np.zeros_like(u_curr)
    
    # --- Phase 1: Predictor (簡易Cauchy-Kowalewski) ---
    # 時間平均した解 q_avg を求める
    ux = u_curr @ D_ref.T * dxi_dx
    uxx = ux @ D_ref.T * dxi_dx
    
    # Taylor展開で時間積分平均を予測
    # q_avg ~ u + (dt/2)u_t + ... = u - (dt/2)a*ux + ...
    q_avg = u_curr - (dt / 2.0) * A_SPD * ux + (dt**2 / 6.0) * (A_SPD**2) * uxx
    
    # 時間平均フラックス
    f_avg = A_SPD * q_avg
    
    # --- Phase 2: Corrector (Strong Form) ---
    # 各要素ごとにループ
    for i in range(NELEM):
        # 1. 内部微分項 (Volume integral part in Strong Form)
        # df/dx = D * f
        dfdx_internal = (f_avg[i, :] @ D_ref.T) * dxi_dx
        
        # 2. 数値フラックス (Numerical Flux) @ Interface
        # 左隣と右隣のインデックス
        idx_L = (i - 1) % NELEM
        idx_R = (i + 1) % NELEM
        
        # Upwind Flux
        # Left Boundary of cell i (x_i-1/2)
        u_minus_L = q_avg[idx_L, -1] # Outside
        u_plus_L  = q_avg[i, 0]      # Inside
        flux_num_L = A_SPD * u_minus_L
        
        # Right Boundary of cell i (x_i+1/2)
        u_minus_R = q_avg[i, -1]     # Inside
        u_plus_R  = q_avg[idx_R, 0]  # Outside
        flux_num_R = A_SPD * u_minus_R
        
        # 3. リフト項 (Surface Correction)
        # 境界での「数値フラックス」と「内部フラックス」のズレを補正
        # SAT (Simultaneous Approximation Term) とも呼ばれます
        
        flux_internal_L = f_avg[i, 0]
        flux_internal_R = f_avg[i, -1]
        
        rhs = -dfdx_internal
        
        # 左境界の補正 (GLL点なのでノード0にのみ作用)
        # Strong form penalty: (f_num - f_internal) / w_0 * (dxi/dx)
        # 左端では法線ベクトルが -1 なので符号に注意
        # 式: + (f_num_L - f_internal_L) * (-1推定) ... ではなく
        # 正しくは: + Lift * (Flux* - Flux)
        # 左端への流入: (Flux_num - Flux_internal) を加算
        rhs[0] += (flux_num_L - flux_internal_L) * (1.0 / weights_ref[0]) * dxi_dx
        
        # 右境界の補正 (GLL点なのでノードNにのみ作用)
        # 右端への流出: -(Flux_num - Flux_internal) を加算 (法線方向)
        rhs[-1] -= (flux_num_R - flux_internal_R) * (1.0 / weights_ref[-1]) * dxi_dx
        
        # 更新
        u_next[i, :] = u_curr[i, :] + dt * rhs
        
    return u_next

# ==============================================================================
# 3. 実行
# ==============================================================================
def main():
    u0 = get_initial_condition(x_coords)
    u_curr = u0.copy()
    
    # タイムステップ計算
    # DGは安定領域が狭いため、少し安全率を見ます
    dt_est = CFL * dx / A_SPD
    n_steps = int(T_FINAL / dt_est)
    dt = T_FINAL / n_steps
    
    print(f"Simulation Start: dt={dt:.4f}, Steps={n_steps}")

    for step in range(n_steps):
        u_curr = aderdg_step_strong(u_curr, dt)

    # プロット
    plt.figure(figsize=(10, 6))
    
    x_exact = np.linspace(X_L, X_R, 1000)
    u_exact = get_initial_condition((x_exact - A_SPD * T_FINAL) % (X_R - X_L))
    
    plt.plot(x_exact, u_exact, 'g-', label='Exact', alpha=0.6)
    
    # 結果の表示（線をつなげる）
    for i in range(NELEM):
        label = 'ADER-DG' if i == 0 else None
        plt.plot(x_coords[i], u_curr[i], 'b.-', lw=1.5, label=label)
        
    plt.title(f"Corrected ADER-DG (Strong Form), N={N}, CFL={CFL}")
    plt.legend()
    plt.grid(True, linestyle=':')
    plt.show()

if __name__ == "__main__":
    main()

```

###
