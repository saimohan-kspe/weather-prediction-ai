"""SkyCast — Project 18, Mohan. Educational verification, not actual forecast.
Run: python project18_weather.py
Optional real data: python project18_weather.py SkyCast-history-rainfall.csv
Install NumPy with pip install numpy.
"""
import sys
import numpy as np
sigmoid = lambda z: 1 / (1 + np.exp(-np.clip(z, -500, 500)))
X = np.array([[4,1],[5,3],[6,2],[8,4],[9,6]], dtype=float)
y = np.array([2,15,16,33,42], dtype=float)
q = np.array([1,7.5,4])
A = np.column_stack([np.ones(len(X)),X])
print("CO1: A =", A, "\nDot/cosine:", X[0]@X[-1], (X[0]@X[-1])/(np.linalg.norm(X[0])*np.linalg.norm(X[-1])))
print("Exact three-point fit", np.linalg.solve(A[[0,2,4]],y[[0,2,4]]))
C = np.cov(X,rowvar=False); eig, V = np.linalg.eigh(C); v = V[:,-1]
if v[0]<0: v=-v
print("CO2:", C, "Eigenvalues",eig[::-1],"PC1",v,"Explained",eig[-1]/sum(eig),"SVD",np.linalg.svd(X-X.mean(axis=0),compute_uv=False))
grad=lambda w: 2/len(y)*A.T@(A@w-y)
loss=lambda w: np.mean((A@w-y)**2)
print("CO3: gradient",grad(np.zeros(3)),"initial loss",loss(np.zeros(3)))
w=np.linalg.solve(A.T@A,A.T@y); gd=np.zeros(3)
for step in range(54299):
    gd -= .005*grad(gd)
    if step<3: print("CO4: GD",step+1,gd,loss(gd))
print("CO4: weights",w,"GD converged",gd,"MSE",loss(w),"R2",1-np.sum((A@w-y)**2)/np.sum((y-y.mean())**2))
t=(y>=20).astype(int)
g=lambda z,a: np.exp(-(z-a.mean())**2/(2*a.var(ddof=1)))/np.sqrt(2*np.pi*a.var(ddof=1))
n=t.mean()*g(q[1],X[t==1,0]); bayes=n/(n+(1-t.mean())*g(q[1],X[t==0,0]))
print("CO5: mean",y.mean(),"variance",y.var(ddof=1),"covariance",np.cov(X[:,0],y)[0,1],"Bayes",bayes)
L=A[:,:2]; lw=np.array([-14.,2.]); lg=L.T@(sigmoid(L@lw)-t)/len(t); lw-=.5*lg
nw=np.array([-13.5,2,.2]); a=sigmoid(A[3]@nw)
print("CO6: rainfall",q@w,"logistic",sigmoid(q[:2]@lw),"neuron",sigmoid(q@nw),"neuron gradient",(a-1)*A[3])
if len(sys.argv)>1:
    d=np.genfromtxt(sys.argv[1],delimiter=',',names=True,dtype=None,encoding='utf-8')
    x=np.column_stack([d['humidity_percent']/10,d['pressure_drop_hpa']]); y=d['rain_mm']; n=int(.8*len(y))
    A=np.column_stack([np.ones(len(y)),x])
    w=np.linalg.lstsq(A[:n],y[:n],rcond=None)[0]
    yh=np.maximum(0,A[n:]@w); yt=y[n:]
    print("REAL HOLDOUT: train",n,"test",len(yt),"weights",w,"MAE",np.mean(abs(yh-yt)),"RMSE",np.sqrt(np.mean((yh-yt)**2)),"rain classification accuracy",np.mean((yh>=20)==(yt>=20)))
