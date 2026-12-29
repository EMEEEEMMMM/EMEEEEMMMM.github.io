---
title: "Math Notes"
description: My notes about limits, derivatives, integrals, Taylor series, differential equations, and Fourier analysis.
date: 2026-04-28T17:40:36+08:00
image: cover.png
math: true
license: CC BY-NC-SA 4.0
comments: true
categories:
    - Notes
tags:
    - Limit
    - Math
    - Derivative
    - Trigonometry
    - Integral
    - Calculus
    - Taylor Series
    - Differential Equations
    - Fourier
build:
    list: always    # Change to "never" to hide the page from the list
---
# Trigonometry:

$$
\begin{align}
& \sin x = \frac{1}{\csc x} \\
& \cos x = \frac{1}{\sec x} \\
& \tan x = \frac{1}{\cot x} \\
& \tan^2 \theta + 1 = \sec^2 \theta \\
& \cot^2 \theta + 1 = \csc^2 \theta \\
& \arcsin x + \arccos x = \frac{\pi}{2} \\
&f(x)=\arctan x + \arctan \frac{1}{x}=\begin{cases}
\frac{\pi}{2}, x > 0 \\
-\frac{\pi}{2}, x < 0
\end{cases}
\end{align}
$$
# Limits:
$$
\begin{align}
\lim_{x \to 0} \frac{\sin (x)}{x} &= 1  \\
e = \lim_{x \to \infty} (1+\frac{1}{x})^x&=\lim_{x \to 0^+} (1+x)^{\frac{1}{x}} \\
\end{align}
$$


# Derivative and Integral:

| Derivative                                                             | Integral                                                          |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------- |
| $$\frac{d}{dx}x^n = nx^{n-1} $$                                        | $$\int x^n dx= \frac{1}{n+1} x^{n+1} + C$$                        |
| $$\frac{d}{dx} \sin x = \cos x$$                                       | $$\int \cos x \ dx = \sin x + C$$                                 |
| $$\frac{d}{dx} \cos x = - \sin x$$                                     | $$\int \sin x \ dx = - \cos x + C$$                               |
| $$\frac{d}{dx}\ln(x) = \frac{1}{x}$$                                   | $$\int \frac{1}{x} dx = \ln \lvert x \rvert + C$$                 |
| $$\frac{d}{dx} e^x = e^x$$                                             | $$\int e^x dx = e^x + C$$                                         |
| $$\frac{d}{dx} a^x = a^x \times \ln a$$                                | $$\int a^x dx=\frac{a^x}{\ln(a)} + C, a>0,a\neq1$$                |
| $$\frac{d}{dx} \tan x=\sec^2 x$$                                       | $$\int \sec^2 x \ dx = \tan x + C$$                               |
| $$\frac{d}{dx} \cot x = -csc^2x$$                                      | $$\int \csc^2 x \ dx = - \cot x + C$$                             |
| $$\frac{d}{dx} \sec x = \sec x \cdot \tan x$$                          | $$\int \sec x \cdot \tan x \ dx = \sec x + C$$                    |
| $$\frac{d}{dx} \csc x = - \csc x \cdot \cot x$$                        | $$\int \csc x \cdot \cot x \ dx = - \csc x + C $$                 |
| $$\frac{d}{dx} \arcsin x = \frac{1}{\sqrt{ 1-x^2 }}$$                  | $$\int \frac{1}{\sqrt{1-x^2}}dx=\arcsin x + C$$                   |
| $$\frac{d}{dx} \arccos x = - \frac{1}{\sqrt{ 1-x^2 }}$$                | $$\int -\frac{1}{\sqrt{1-x^2}}dx = \arccos x + C$$                |
| $$\frac{d}{dx} \arctan x = \frac{1}{1+x^2}$$                           | $$\int \frac{1}{1+x^2}dx = \arctan x + C$$                        |
| $$\frac{d}{dx} sec^{-1} x = \frac{1}{\lvert x \rvert \sqrt{x^2 - 1}}$$ | $$\int \frac{1}{\lvert x \rvert \sqrt{x^2-1}}dx = sec^{-1}x + C$$ |
## More Integration Formula:
$$
\begin{align}
\int \tan x \ dx &= \ln \lvert \sec x \rvert + C \ or \ -\ln\lvert \cos x \rvert + C \\
\int \cot x \ dx &= \ln \lvert \sin x \rvert + C \ or \ -\ln\lvert \csc x \rvert + C \\
\int \sec x \ dx &= \ln \lvert \sec x + \tan x \rvert + C \\
\int \csc x \ dx &= \ln \lvert \csc x - \cot x \rvert + C \\
\int \ln x \ dx &= x \ \ln \lvert x \rvert  - x + C \\
\int \frac{1}{\sqrt{a^2-x^2}} dx &= \arcsin(\frac{x}{a}) + C \\
\int \frac{1}{a^2+x^2} dx &= \frac{1}{a} \arctan (\frac{x}{a}) + C \\
\int \frac{1}{x{\sqrt{x^2-a^2}}} dx &= \frac{1}{a} \sec^{-1}\lvert\frac{x}{a} \rvert + C \ or \ \frac{1}{a} \arccos \lvert \frac{a}{x} \rvert + C \\
\int \sin^2 x \ dx &= \frac{x}{2} - \frac{\sin 2x}{4} + C
\end{align}
$$

## Mean Value Theorem (MVT):

Let $f$ be a function that satisfies the following two properties:
- $f$ is continuous on the closed interval $\left[a, b \right]$
- $f$ is differentiable on the open interval $\left[a, b\right]$

Then, there exist a number $c \in \left(a, b\right)$ such that:
$$
f'(c) = \frac{f(b) - f(a)}{b - a}
$$


## U-Substitution Method:
If $f(g(x))$ and $f \prime$ are continuous and $F \prime = f$, then
$$\int f(g(x))g\prime(x)dx = F(g(x)) + C$$
Let $u=g(x)$, then $du = g \prime (x) dx$:
$$\int f(g(x))g\prime(x)dx = \int f(u) du = F(u) + C = F(g(x)) + C$$
## Integration by Parts:
According to the product rule for differentiation:
$$
\frac{d}{dx} (uv) = u \frac{dv}{dx} + v \frac{du}{dx}
$$
Integrating tells us that:
$$
uv = \int u \frac{dv}{dx} + \int v \frac{du}{dx}
$$
Therefore:
$$
\int u \frac{dv}{dx} = uv - \int v \frac{du}{dx}
$$
## Trigonometrical substitution:
Find: 
$$I = \int \sqrt{a^2-x^2}dx, a \geq 0$$
First, solve the inequality:
$$
\begin{align*} \\
a^2 - x^2 &\ge 0 \\
\implies x^2 &\le a^2 \\
\implies -a &\le x \le a
\end{align*}
$$

Second, substitute x with a trigonometric function and solve the integral:
Let $x=a \sin t$, $t \in \left[-\frac{\pi}{2},\frac{\pi}{2} \right]$, then $dx = a \cdot \cos t dt$
$$
\begin{align}
I &= \int \sqrt{a^2 - (a \sin t)^2} a \cdot \cos t dt \\
&= \int \sqrt{a^2(1-\sin^2 t)} a \cdot \cos t dt \\
&= \int a^2 \cdot \cos^2 t \ dt \\
&= a^2 \int \frac{\cos (2t) + 1}{2} dt \\
&= a^2 \int \frac{1}{2} \cos 2t + \frac{1}{2} dt \\
&= \frac{a^2}{2} \sin t \cdot \cos t + \frac{a^2}{2} \cdot t + C
\end{align}
$$
Third, substitute x back into the expression by imagining a "fake" triangle:
$$
\begin{align}
I &= \frac{x}{2} \sqrt{a^2 - x^2} + \frac{a^2}{2} \arcsin (\frac{x}{a}) + C
\end{align}
$$
## Integration by Partial Fractions:
Factor the denominator of the function, list the equations and solve them using the undetermined coefficient method. The big function will be split into two or more small functions which are easier to integrate than a whole big function.

# First-Fundamental Theorems of Calculus:
If $f$ is continuous on $[a, b]$ and $F$ is an anti derivative of  $f$ on $[a, b]$, then
$$
\begin{align}
&\int_a^b f(x) dx = F(b) - F(a) \\
&Note: \ F(b) - F(a) \ is \ often \ denoted \ as [F(x)]^b_a
\end{align}
$$

# Area Between Two curves:
$$
\begin{align}
A = \int^b_a(upper \ curve - lower \ curve) dx
\end{align}
$$

# Volumes and Definite Integrals:
## The Disc Method:
Revolving about a line $y=k$:
$$
V = \pi \int^b_c(f(x) - k)^2 dx, where \ \lvert f(x) - k \rvert = radius
$$
Revolving about a line $x=b$:
$$
V = \pi \int^d_c (g(y) - h)^2 dy, where \ \lvert g(y) - h \rvert = radius
$$
## The Washer Method:
The volume of a solid (with a hole in the middle) generated by revolving a region bounded by 2 curves:
About a line $x=h$:
$$
V = \pi \int^b_a \left[ (f(x) - h)^2 - (g(x) - h)^2 \right]dx
$$
About a line $y=k$:
$$
V = \pi \int^d_c \left[(p(y) - k)^2 - (q(y) - k)^2 \right]dy
$$

# Integration of Parametric, Polar, Vector Curves:
## Parametric Curves:
### Area:
For a curve defined parametrically by $x=f(t)$ and $y=g(t)$, the area bounded by the curve between $t=\alpha$ and $t=\beta$ is $A = \int^\beta_\alpha g(t)f\prime(t)dt$.
### Arc Length for Parametric Curves:
The length of that arc is $L = \int^\beta_\alpha \sqrt{(\frac{dx}{dt})^2+(\frac{dy}{dt})^2} dt$.

Proof:
Divide the parametric interval $\left[\alpha, \beta \right]$ into $n$ intervals.
$$
\alpha = t_0 < t_1 < t_2 < \cdots < t_n = \beta
$$
The corresponding delta t for every interval is $\Delta t_i=t_i - t_{i-1}$,  correspond to the point on the curve is $P_i(x_i, y_i)$, where $x_i=f(t_i), y_i=g(t_i)$.
Connect the neighboring points $P_{i-1}$ and $P_{i}$ with a straight line, the total length of which is the sum of the lengths of all the segments:
$$
L_n = \Sigma_{i=1}^n \lvert P_{i-1}P_{i} \rvert
$$
When the maximum length of the intervals $\lambda = \max (\Delta t_1, \Delta t_2, \cdots, \Delta t_n) \to 0$, the limit of $L_n$ exist, this limit is the length of the curve:
$$
L = \lim_{\lambda \to 0} \Sigma_{i=1}^n \lvert P_{i-1} P_{i} \rvert
$$

According to Pythagorean theorem, every segment $\lvert P_{i-1} P_{i} \rvert$ can be expressed as:
$$
\begin{align}
&\lvert P_{i-1} P_{i} \rvert = \sqrt{(\Delta x_i)^2 + (\Delta y_{i})^2} \\
&where \ \Delta x_i = x_i - x_{i-1} = f(t_i) - f(t_{i-1}), \Delta y_i = y_i - y_{i-1} = g(t_i) - g(t_{i-1})
\end{align}
$$

According to the Lagrange mean value theorem, for every interval $\left[t_{i-1} , t_i \right]$, there must exist $\xi_i \in (t_{i-1}, t_i)$, such that $\Delta x_i = f\prime(\xi_i) \cdot \Delta t_i$. Similarly, there must also exist $\eta_i \in (t_{i-1}, t_i)$, such that $\Delta y_i = g\prime(\eta_i) \cdot \Delta t_i$.
Substitute them into the segments' expression:
$$
\begin{align}
\lvert P_{i-1} P_{i} \rvert &= \sqrt{(f\prime (\xi_i)\Delta t_i)^2 + (g\prime(\eta_i)\Delta t_i)^2} \\
\lvert P_{i-1} P_{i} \rvert &= \sqrt{(f\prime (\xi_i))^2 + (g\prime(\eta_i))^2} \ \cdot \Delta t_i
\end{align}
$$
So the expression of the length of the curve becomes:
$$
L = \lim_{\lambda \to 0} \Sigma_{i=1}^n \sqrt{(f\prime (\xi_i))^2 + (g\prime(\eta_i))^2} \ \cdot \Delta t_i
$$
Since when  $\lambda \to 0$, the difference between $\eta_i$ and $\xi_i$ is also approaching 0 $\eta_i - \xi_i \to 0$, replacing $\eta_i$ by $\xi_i$ will remain the limit unchanged.
According to the definition of the definite integral, when $\lambda \to 0$, the limit of Riemann sum is the definite integral on interval $\left[\alpha, \beta \right]$:
$$
L = \lim_{\lambda \to 0} L_n =  \int ^\beta_\alpha \sqrt{(f\prime (t))^2 + (g\prime(t))^2} \ dt = \int^\beta_\alpha \sqrt{(\frac{dx}{dt})^2 + (\frac{dy}{dt})^2} \ dt
$$

### Surface Area for Parametric Curves:
The surface area created when that arc is revolved about the x-axis is
$$
S = \int^\beta_\alpha 2 \pi y \sqrt{(\frac{dx}{dt})^2 + (\frac{dy}{dt})^2} dt
$$

## Polar Curves
### Area for Polar Curves:
If $r=f(\theta)$ is a continuous polar curve on the interval $\alpha \leq \theta \leq \beta$ and $\alpha < \beta < \alpha + 2 \pi$, then the area enclosed by the polar curve is 
$$
A = \frac{1}{2} \int^\beta_\alpha \left[f(\theta)\right]^2 d\theta = \frac{1}{2} \int^\beta_\alpha r^2 d\theta
$$

### Arc Length for Polar Curves:
For a polar graph defined on a interval $\left(\alpha, \beta \right)$, if the graph does not retrace itself in that interval and if $\frac{dr}{d\theta}$ is continuous, then the length of the arc from $\theta=\alpha$ to $\theta = \beta$ is 
$$
L = \int^\beta_\alpha \sqrt{r^2 + (\frac{dr}{d\theta})^2} d\theta
$$

## Vector Curves
$$
\mathbf{r}(t) = \langle x(t), y(t) \rangle
$$

Let $\mathbf{r}$ and $\mathbf{u}$ be differentiable vector-valued functions of $t$, let $f$ be a differentiable real-valued function of $t$, and let $c$ be a scalar.

We can deduce that:

$$
\begin{align*}
\frac{d}{dt} \left[c \mathbf{r}(t)\right] &= c \mathbf{r}'(t)  \quad \quad \quad \quad &Scalar \ multiple  \\
\frac{d}{dt} \left[\mathbf{r}(t) \pm \mathbf{u}(t)\right] &= \mathbf{r}'(t) \pm \mathbf{u}'(t) \quad \quad \quad \quad & Sum \ and \ difference \\
\frac{d}{dt} \left[f(t) \mathbf{u}(t)\right] &= f'(t) \mathbf{u}(t) + f(t) \mathbf{u}'(t)  \quad \quad \quad \quad &Scalar \ product \\
\frac{d}{dt} \left[\mathbf{r}(t) \cdot \mathbf{u}(t)\right] &=\mathbf{r}'(t) \cdot \mathbf{u}(t) + \mathbf{r}(t) \cdot \mathbf{u}'(t)  \quad \quad \quad \quad & Dot  \ product \\
\frac{d}{dt} \left[\mathbf{r}(t) \times \mathbf{u}(t)\right] &=\mathbf{r}'(t) \times \mathbf{u}(t) + \mathbf{r}(t) \times \mathbf{u}'(t)  \quad \quad \quad \quad & Cross  \ product \\
\frac{d}{dt} \left[\mathbf{r}(f(t))\right] &= \mathbf{r}'(f(t)) \cdot f'(t) \quad \quad \quad \quad &Chain \ rule \\
If \ \mathbf{r}(t) \cdot \mathbf{r}(t) &= c, then \ \mathbf{r}(t) \cdot \mathbf{r}'(t) = 0
\end{align*}
$$

Let $f$, $g$, and $h$ be integrable real-valued functions over the closed interval $\left[a, b\right]$.
The indefinite integral of a vector-valued function $\mathbf{r}(t) = f(t) \hat{i} + g(t) \hat{j}$ is:
$$
\int\left[f(t) \hat{i} + g(t) \hat{j}\right] dt = \left[\int f(t) dt \right] \hat{i} + \left[\int g(t) dt \right] \hat{j}.
$$
The definite integral of a vector-valued function is:
$$
\int^b_a\left[f(t) \hat{i} + g(t) \hat{j}\right] dt = \left[\int^b_a f(t) dt \right] \hat{i} + \left[\int^b_a g(t) dt \right] \hat{j}.
$$

While in the AP calculus bc, there is a fixed rountine.

$$
\begin{align}
\mathbf{r}'(t) = \langle x'(t), y'(t) \rangle \\
\mathbf{v}(t) = \mathbf{r}'(t) \\
\mathbf{a}(t) = \mathbf{v}'(t) = \mathbf{r}''(t)
\end{align}
$$

For given $\mathbf{v}(t) = \langle x'(t), y'(t) \rangle$, from time interval $t=a$ to $t=b$:
The displacement (Only cares about the the Euclidean distance from the inital point to the final point):

$$
\mathbf{r}(b) - \mathbf{r}(a) = \int^b_a \mathbf{v}(t) dt = \langle \int^b_af'(t) dt , \int^b_a y'(t) dt \rangle
$$

The total distance travelled (cares about how far the particle actually went):

$$
Total \  distance = \int^b_a \lvert \mathbf{v}(t) \rVert dt = \int^b_a \sqrt{\left[x'(t)\right]^2 + \left[y'(t)\right]^2} dt 
$$



# Taylor and Maclaurin Series

## Maclaurin Polynomials and Maclaurin Series

Suppose a function $f(x)$ is infinitely differentiable at $x = 0$. Our goal is to construct an $n$-th degree polynomial
$$
P_n(x) = c_0 + c_1 x + c_2 x^2 + c_3 x^3 + \cdots + c_n x^n
$$
that approximates $f(x)$ near $x = 0$ by requiring $P_n$ and $f$ to agree in value and in their first $n$ derivatives at $x = 0$:
$$
P_n^{(k)}(0) = f^{(k)}(0), \qquad k = 0, 1, 2, \dots, n,
$$
with the conventions $f^{(0)} = f$ and $0! = 1$.

Differentiate $P_n(x)$ repeatedly and evaluate at $x = 0$:
$$
\begin{align}
P_n(x) &= c_0 + c_1 x + c_2 x^2 + c_3 x^3 + \cdots + c_n x^n &&\implies P_n(0) = c_0 = 0!\,c_0, \\
P_n'(x) &= c_1 + 2c_2 x + 3c_3 x^2 + \cdots + nc_n x^{n-1} &&\implies P_n'(0) = 1!\,c_1, \\
P_n''(x) &= 2 \cdot 1\,c_2 + 3 \cdot 2\,c_3 x + \cdots + n(n-1)c_n x^{n-2} &&\implies P_n''(0) = 2!\,c_2, \\
P_n'''(x) &= 3 \cdot 2 \cdot 1\,c_3 + \cdots + n(n-1)(n-2)c_n x^{n-3} &&\implies P_n'''(0) = 3!\,c_3.
\end{align}
$$

In general, when differentiating $P_n(x)$ a total of $k$ times ($0 \le k \le n$):
- Every term $c_j x^j$ with $j < k$ becomes $0$.
- The term $c_k x^k$ becomes $k(k-1)\cdots 2 \cdot 1 c_k = k! c_k$.
- Every term $c_j x^j$ with $j > k$ still contains a positive power $x^{j-k}$, so it vanishes when we set $x = 0$.

Therefore:
$$
P_n^{(k)}(0) = k!\,c_k = f^{(k)}(0) \implies c_k = \frac{f^{(k)}(0)}{k!}.
$$

This yields the **$n$-th degree Maclaurin polynomial** of $f$:
$$
P_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(0)}{k!} x^k = f(0) + f'(0)x + \frac{f''(0)}{2!}x^2 + \frac{f'''(0)}{3!}x^3 + \cdots + \frac{f^{(n)}(0)}{n!}x^n.
$$

Letting $n \to \infty$ gives the **Maclaurin series** of $f$:
$$
\sum_{n=0}^{\infty} \frac{f^{(n)}(0)}{n!} x^n.
$$

> [!IMPORTANT]
> At this stage, the Maclaurin series is only a candidate infinite series whose derivatives match $f$ at $x = 0$. Whether it actually converges to $f(x)$ away from $x = 0$ must be verified using the remainder term (see **Remainder Term and Convergence** below).

## Common Maclaurin Series

### $f(x) = e^x$

For every $n \ge 0$, $f^{(n)}(x) = e^x$, so $f^{(n)}(0) = e^0 = 1$. Thus the Maclaurin series is:
$$
e^x = \sum_{n=0}^{\infty} \frac{x^n}{n!} = 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \cdots \qquad (x \in \mathbb{R}).
$$

### $f(x) = \sin x$

Compute successive derivatives at $x = 0$:
$$
\begin{align}
f(x) &= \sin x &&\implies f(0) = 0, \\
f'(x) &= \cos x &&\implies f'(0) = 1, \\
f''(x) &= -\sin x &&\implies f''(0) = 0, \\
f'''(x) &= -\cos x &&\implies f'''(0) = -1, \\
f^{(4)}(x) &= \sin x &&\implies f^{(4)}(0) = 0.
\end{align}
$$
The pattern repeats with period $4$: all even-order terms vanish, and the odd-order derivatives $f^{(2n+1)}(0)$ alternate as $(-1)^n$. Therefore:
$$
\sin x = \sum_{n=0}^{\infty} \frac{(-1)^n x^{2n+1}}{(2n+1)!} = x - \frac{x^3}{3!} + \frac{x^5}{5!} - \frac{x^7}{7!} + \cdots \qquad (x \in \mathbb{R}).
$$

### $f(x) = \cos x$

Compute successive derivatives at $x = 0$:
$$
\begin{align}
f(x) &= \cos x &&\implies f(0) = 1, \\
f'(x) &= -\sin x &&\implies f'(0) = 0, \\
f''(x) &= -\cos x &&\implies f''(0) = -1, \\
f'''(x) &= \sin x &&\implies f'''(0) = 0, \\
f^{(4)}(x) &= \cos x &&\implies f^{(4)}(0) = 1.
\end{align}
$$
All odd-order terms vanish, and the even-order derivatives $f^{(2n)}(0)$ alternate as $(-1)^n$ (which also agrees with differentiating the series for $\sin x$ term by term):
$$
\cos x = \sum_{n=0}^{\infty} \frac{(-1)^n x^{2n}}{(2n)!} = 1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \frac{x^6}{6!} + \cdots \qquad (x \in \mathbb{R}).
$$

*(We will prove below that these three series converge to $e^x$, $\sin x$, and $\cos x$ for all $x \in \mathbb{R}$.)*

### $f(x) = \frac{1}{1-x}$ (Geometric Series)

Consider the finite partial sum $S_n = 1 + x + x^2 + \cdots + x^n$. Multiplying both sides by $x$ gives $xS_n = x + x^2 + \cdots + x^{n+1}$. Subtracting the second equation from the first yields:
$$
(1 - x)S_n = 1 - x^{n+1} \implies S_n = \frac{1 - x^{n+1}}{1 - x} \qquad (x \neq 1).
$$
When $|x| < 1$, we have $\lim_{n \to \infty} x^{n+1} = 0$, so:
$$
\frac{1}{1-x} = \sum_{n=0}^{\infty} x^n = 1 + x + x^2 + x^3 + \cdots \qquad (|x| < 1).
$$
This matches the Maclaurin coefficients as well, since $f^{(n)}(x) = \frac{n!}{(1-x)^{n+1}}$ gives $\frac{f^{(n)}(0)}{n!} = 1$.

### $\ln(1+x)$ and $\arctan x$ (by Substitution and Integration)

Replace $x$ with $-t$ in $\frac{1}{1-x}$:
$$
\frac{1}{1+t} = \sum_{n=0}^{\infty} (-1)^n t^n \qquad (|t| < 1).
$$
Integrating term by term from $0$ to $x$ for $|x| < 1$:
$$
\ln(1+x) = \int_0^x \frac{1}{1+t}\,dt = \sum_{n=0}^{\infty} \frac{(-1)^n x^{n+1}}{n+1} = x - \frac{x^2}{2} + \frac{x^3}{3} - \frac{x^4}{4} + \cdots \qquad (-1 < x \le 1).
$$
Similarly, replace $x$ with $-t^2$ in $\frac{1}{1-x}$:
$$
\frac{1}{1+t^2} = \sum_{n=0}^{\infty} (-1)^n t^{2n} \qquad (|t| < 1),
$$
and integrate term by term from $0$ to $x$ for $|x| < 1$:
$$
\arctan x = \int_0^x \frac{1}{1+t^2}\,dt = \sum_{n=0}^{\infty} \frac{(-1)^n x^{2n+1}}{2n+1} = x - \frac{x^3}{3} + \frac{x^5}{5} - \frac{x^7}{7} + \cdots \qquad (-1 \le x \le 1).
$$

> [!NOTE]
> Term-by-term integration preserves the radius of convergence ($R = 1$), but endpoint behavior must be checked separately:
> - For $\ln(1+x)$: at $x = 1$, $\sum \frac{(-1)^n}{n+1}$ converges by the Alternating Series Test; at $x = -1$, $-\sum \frac{1}{n+1}$ diverges (negative harmonic series).
> - For $\arctan x$: at both $x = 1$ and $x = -1$, the series converges by the Alternating Series Test.

## Generalizing to Taylor Series (Centered at $x = a$)

Suppose $f$ is infinitely differentiable at an arbitrary point $x = a$. Define the shifted function:
$$
g(u) = f(a + u).
$$
Because $\frac{d}{du}(a + u) = 1$, the chain rule gives:
$$
g^{(k)}(u) = f^{(k)}(a + u) \implies g^{(k)}(0) = f^{(k)}(a) \qquad (k = 0, 1, 2, \dots).
$$
Applying the Maclaurin polynomial formula to $g(u)$:
$$
P_n(u) = \sum_{k=0}^{n} \frac{g^{(k)}(0)}{k!} u^k = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!} u^k.
$$
Substituting back $u = x - a$ (so $a + u = x$) gives the **$n$-th degree Taylor polynomial of $f$ centered at $x = a$**:
$$
P_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k = f(a) + f'(a)(x - a) + \frac{f''(a)}{2!}(x - a)^2 + \cdots + \frac{f^{(n)}(a)}{n!}(x - a)^n.
$$
The Maclaurin polynomial is simply the special case $a = 0$. Letting $n \to \infty$ gives the **Taylor series centered at $x = a$**:
$$
\sum_{n=0}^{\infty} \frac{f^{(n)}(a)}{n!}(x - a)^n.
$$

## Remainder Term and Convergence

Define the remainder (approximation error) after $n$ degrees as:
$$
R_n(x) = f(x) - P_n(x).
$$
Then the Taylor series converges to $f(x)$ at a point $x$ if and only if:
$$
\lim_{n \to \infty} R_n(x) = 0.
$$

### Proof of the Lagrange Remainder

Assume $f$ has continuous derivatives up to order $n$ on the closed interval $I$ between $a$ and $x$, and that $f^{(n+1)}$ exists on the open interval between $a$ and $x$.

If $x = a$, then $R_n(a) = 0$, and the formula below holds trivially with $\xi = a$. Now suppose $x \neq a$. Since $(x - a)^{n+1} \neq 0$, there exists a unique constant $M$ (depending on the fixed $a$ and $x$) such that:
$$
R_n(x) = M(x - a)^{n+1}, \qquad \text{i.e.,} \qquad f(x) - P_n(x) - M(x - a)^{n+1} = 0.
$$

Hold $x$ fixed and define an auxiliary function of $t \in I$ by replacing the expansion center $a$ with $t$:
$$
F(t) = f(x) - \sum_{k=0}^{n} \frac{f^{(k)}(t)}{k!}(x - t)^k - M(x - t)^{n+1}.
$$

Check the values at the two endpoints:
- At $t = x$, every term containing $(x - t)^k$ with $k \ge 1$ (and $(x - t)^{n+1}$) vanishes, leaving only $k = 0$:
  $$
  F(x) = f(x) - f(x) - 0 = 0.
  $$
- At $t = a$, by our choice of $M$:
  $$
  F(a) = f(x) - P_n(x) - M(x - a)^{n+1} = 0.
  $$

Now differentiate $F(t)$ with respect to $t$ (remembering that $x$ is constant, so $\frac{d}{dt}(x - t) = -1$):
$$
\begin{align}
F'(t) &= 0 - f'(t) - \sum_{k=1}^{n} \left[\frac{f^{(k+1)}(t)}{k!}(x - t)^k - \frac{f^{(k)}(t)}{(k-1)!}(x - t)^{k-1}\right] + M(n+1)(x - t)^n.
\end{align}
$$
Observe that the sum telescopes: writing $b_k = \frac{f^{(k+1)}(t)}{k!}(x - t)^k$ (with $b_0 = f'(t)$), the $k$-th bracket is $b_k - b_{k-1}$, so
$$
\sum_{k=1}^{n} (b_k - b_{k-1}) = b_n - b_0 = \frac{f^{(n+1)}(t)}{n!}(x - t)^n - f'(t).
$$
Substituting this back cancels $-f'(t)$ and $+f'(t)$:
$$
\begin{align}
F'(t) &= -f'(t) - \left(\frac{f^{(n+1)}(t)}{n!}(x - t)^n - f'(t)\right) + M(n+1)(x - t)^n \\
&= \left[M(n+1) - \frac{f^{(n+1)}(t)}{n!}\right](x - t)^n.
\end{align}
$$
*(This formula also holds directly for $n = 0$, where the sum is empty and $F'(t) = -f'(t) + M$.)*

Because $F$ is continuous on the closed interval $I$, differentiable on the open interval between $a$ and $x$, and satisfies $F(a) = F(x) = 0$, **Rolle's Theorem** (the special case of the MVT where $F(a) = F(x)$) guarantees a number $\xi$ strictly between $a$ and $x$ such that $F'(\xi) = 0$. Since $\xi \neq x$, we have $(x - \xi)^n \neq 0$, so:
$$
M(n+1) - \frac{f^{(n+1)}(\xi)}{n!} = 0 \implies M = \frac{f^{(n+1)}(\xi)}{(n+1)!}.
$$

Substituting $M$ back into $R_n(x) = M(x - a)^{n+1}$ gives the **Lagrange Remainder**:
$$
R_n(x) = \frac{f^{(n+1)}(\xi)}{(n+1)!}(x - a)^{n+1}, \qquad \xi \text{ strictly between } a \text{ and } x.
$$

### Proving $e^x$, $\sin x$, and $\cos x$ Converge for All $x \in \mathbb{R}$

First, show that $\lim_{n \to \infty} \frac{|x|^n}{n!} = 0$ for every $x \in \mathbb{R}$:
- For $x = 0$, $\frac{0^n}{n!} = 0$ for all $n \ge 1$.
- For $x \neq 0$, choose a fixed integer $N \ge 2|x|$. For any $n > N$, every factor $\frac{|x|}{j}$ with $j \ge N + 1$ satisfies $\frac{|x|}{j} < \frac{1}{2}$, so:
  $$
  0 \le \frac{|x|^n}{n!} = \frac{|x|^N}{N!} \cdot \frac{|x|}{N+1} \cdot \frac{|x|}{N+2} \cdots \frac{|x|}{n} \le \frac{|x|^N}{N!}\left(\frac{1}{2}\right)^{n-N}.
  $$
  As $n \to \infty$, $\left(\frac{1}{2}\right)^{n-N} \to 0$, so by the Squeeze Theorem, $\lim_{n \to \infty} \frac{|x|^n}{n!} = 0$.

Now apply the Lagrange Remainder at $a = 0$:
- **$f(x) = e^x$**: $f^{(n+1)}(\xi) = e^{\xi}$. Since $\xi$ lies between $0$ and $x$, we always have $0 < e^{\xi} \le e^{|x|}$ (if $x \ge 0$, $e^\xi \le e^x = e^{|x|}$; if $x < 0$, $e^\xi \le e^0 = 1 < e^{|x|}$). Hence:
  $$
  0 \le |R_n(x)| = \frac{e^{\xi}}{(n+1)!}|x|^{n+1} \le e^{|x|} \frac{|x|^{n+1}}{(n+1)!} \xrightarrow{n \to \infty} 0.
  $$
- **$f(x) = \sin x$ and $f(x) = \cos x$**: every derivative satisfies $|f^{(n+1)}(\xi)| \le 1$, so:
  $$
  0 \le |R_n(x)| \le \frac{|x|^{n+1}}{(n+1)!} \xrightarrow{n \to \infty} 0.
  $$

By the Squeeze Theorem, $R_n(x) \to 0$ for all $x \in \mathbb{R}$ in all three cases.

### Ratio Test (Radius of Convergence)

For a series $\sum a_n$ with $a_n \neq 0$ eventually, let:
$$
L = \lim_{n \to \infty} \left|\frac{a_{n+1}}{a_n}\right|.
$$
- If $L < 1$, the series converges absolutely.
- If $L > 1$ (or $L = \infty$), the series diverges.
- If $L = 1$, the test is inconclusive (check endpoints individually).

Examples:
1. For $e^x = \sum_{n=0}^{\infty} \frac{x^n}{n!}$ (or any complex $z \in \mathbb{C}$):
   $$
   \lim_{n \to \infty} \left|\frac{z^{n+1}/(n+1)!}{z^n/n!}\right| = \lim_{n \to \infty} \frac{|z|}{n+1} = 0 < 1.
   $$
   So the series converges absolutely for all $z \in \mathbb{C}$ (radius of convergence $R = \infty$).
2. For $\frac{1}{1-x} = \sum_{n=0}^{\infty} x^n$:
   $$
   \lim_{n \to \infty} \left|\frac{x^{n+1}}{x^n}\right| = |x|.
   $$
   It converges for $|x| < 1$ and diverges for $|x| > 1$. At $x = \pm 1$, the terms do not approach $0$, so it diverges there as well. Thus $R = 1$ and the interval of convergence is $(-1, 1)$.

## Euler's Formula (via Maclaurin Series)

Because the power series $\sum_{n=0}^{\infty} \frac{z^n}{n!}$ converges absolutely for all $z \in \mathbb{C}$, we may substitute $z = i\theta$ ($\theta \in \mathbb{R}$) and freely regroup terms into real and imaginary parts.

Note that powers of $i$ repeat with period $4$: $i^0 = 1$, $i^1 = i$, $i^2 = -1$, $i^3 = -i$, $i^4 = 1$, so for every integer $k \ge 0$:
$$
i^{2k} = (i^2)^k = (-1)^k, \qquad i^{2k+1} = i \cdot i^{2k} = i(-1)^k.
$$

Splitting the sum into even indices ($n = 2k$) and odd indices ($n = 2k+1$):
$$
\begin{align}
e^{i\theta} &= \sum_{n=0}^{\infty} \frac{(i\theta)^n}{n!} \\
&= \sum_{k=0}^{\infty} \frac{(i\theta)^{2k}}{(2k)!} + \sum_{k=0}^{\infty} \frac{(i\theta)^{2k+1}}{(2k+1)!} \\
&= \sum_{k=0}^{\infty} \frac{(-1)^k \theta^{2k}}{(2k)!} + i \sum_{k=0}^{\infty} \frac{(-1)^k \theta^{2k+1}}{(2k+1)!} \\
&= \cos\theta + i\sin\theta.
\end{align}
$$

Replacing $\theta$ by $-\theta$ (using $\cos(-\theta) = \cos\theta$ and $\sin(-\theta) = -\sin\theta$) gives:
$$
e^{-i\theta} = \cos\theta - i\sin\theta.
$$

Adding and subtracting the two equations yields the exponential expressions for cosine and sine:
$$
\cos\theta = \frac{e^{i\theta} + e^{-i\theta}}{2}, \qquad \sin\theta = \frac{e^{i\theta} - e^{-i\theta}}{2i}.
$$

*(For how Euler's formula extends to rotations and quaternions, see [Quaternions](/posts/quaternion/).)*

# Differential Equations

## Separable Differential Equations:
1. Separate the variables: $g(y)dy = f(x) dx$
2. Integrate both sides: $\int g(y) dy = \int f(x) dx$
3. Solve for $y$ to get a general solution
4. Substitute given conditions to get a particular solution
5. Verify your result by differentiating

## Logistic Differential Equations:
Logistic growth is represented by the differential equation:
$$
\frac{dP}{dt} = kP\left(1 - \frac{P}{K}\right),
$$
where $P$ is the population, $K > 0$ is the carrying capacity, and $k$ is the proportionality constant.

First, check for constant (**equilibrium**) solutions by setting $\frac{dP}{dt} = 0$:
$$
P(t) \equiv 0 \qquad \text{and} \qquad P(t) \equiv K.
$$

Now assume $P \neq 0$ and $P \neq K$, and separate variables:
$$
\frac{dP}{dt} = \frac{kP(K - P)}{K} \implies \frac{K}{P(K - P)}\,dP = k\,dt.
$$

Decompose the left-hand side using partial fractions:
$$
\frac{K}{P(K - P)} = \frac{A}{P} + \frac{B}{K - P} \implies K = A(K - P) + BP.
$$
- Setting $P = 0$ gives $K = AK \implies A = 1$.
- Setting $P = K$ gives $K = BK \implies B = 1$.

Thus $\frac{K}{P(K - P)} = \frac{1}{P} + \frac{1}{K - P}$. Integrate both sides:
$$
\begin{align}
\int \left(\frac{1}{P} + \frac{1}{K - P}\right) dP &= \int k\,dt \\
\ln|P| - \ln|K - P| &= kt + C_1 \\
\ln\left|\frac{P}{K - P}\right| &= kt + C_1 \\
\left|\frac{P}{K - P}\right| &= e^{kt + C_1} = e^{C_1} e^{kt}.
\end{align}
$$
Dropping the absolute value by letting $C_2 = \pm e^{C_1}$ (so $C_2$ can be any nonzero real constant, which also covers the case $P > K$):
$$
\begin{align}
\frac{P}{K - P} &= C_2 e^{kt} \\
P &= C_2 e^{kt}(K - P) \\
P(C_2 e^{kt} + 1) &= C_2 K e^{kt} \\
P(t) &= \frac{C_2 K e^{kt}}{C_2 e^{kt} + 1} = \frac{K}{1 + A e^{-kt}}, \qquad \text{where } A = \frac{1}{C_2}.
\end{align}
$$

> [!NOTE]
> Setting $A = 0$ recovers the equilibrium solution $P(t) \equiv K$. When $P(0) \neq 0$, substituting $t = 0$ gives $A = \frac{K - P(0)}{P(0)}$. The equilibrium solution $P(t) \equiv 0$ is kept separately (it corresponds to $C_2 = 0$).

## First-Order Linear ODEs (Integrating Factor)

A first-order linear ODE in standard form is:
$$
y' + P(x)y = Q(x),
$$
where $P(x)$ and $Q(x)$ are continuous on an interval $I$.

Usually we cannot separate variables directly, but the left-hand side looks similar to the product rule $(\mu y)' = \mu y' + \mu' y$. Multiply both sides by an unknown positive function $\mu(x)$ (called the **integrating factor**):
$$
\mu(x)y' + \mu(x)P(x)y = \mu(x)Q(x).
$$

To make the left-hand side collapse into $\frac{d}{dx}\big[\mu(x)y\big] = \mu(x)y' + \mu'(x)y$, we need:
$$
\mu'(x) = \mu(x)P(x).
$$
This is a separable ODE for $\mu(x)$ (with $\mu > 0$):
$$
\frac{1}{\mu}\,d\mu = P(x)\,dx \implies \ln \mu(x) = \int P(x)\,dx + C_0 \implies \mu(x) = e^{C_0} e^{\int P(x)\,dx}.
$$
Since $e^{C_0}$ is a nonzero constant that multiplies both sides of the ODE and immediately cancels out, we only need **one** particular integrating factor and may choose $C_0 = 0$ (any single antiderivative of $P$):
$$
\mu(x) = e^{\int P(x)\,dx}.
$$
Because $\mu(x) > 0$ everywhere, multiplying by $\mu(x)$ neither introduces nor removes any solutions.

Now substitute back, rewrite the left-hand side as a single derivative, and integrate (keeping the integration constant $C$ here):
$$
\begin{align}
\frac{d}{dx}\big[\mu(x)y\big] &= \mu(x)Q(x) \\
\mu(x)y &= \int \mu(x)Q(x)\,dx + C \\
y(x) &= \frac{1}{\mu(x)}\left(\int \mu(x)Q(x)\,dx + C\right).
\end{align}
$$

### Example: $y' + 2y = e^{3x}$

Here $P(x) = 2$ and $Q(x) = e^{3x}$.
1. Integrating factor: $\mu(x) = e^{\int 2 dx} = e^{2x}$.
2. Multiply both sides by $e^{2x}$:
   $$
   e^{2x}y' + 2e^{2x}y = e^{5x} \implies \frac{d}{dx}\big(e^{2x}y\big) = e^{5x}.
   $$
3. Integrate both sides and solve for $y$:
   $$
   e^{2x}y = \frac{1}{5}e^{5x} + C \implies y(x) = \frac{1}{5}e^{3x} + Ce^{-2x}.
   $$
4. Verify: $y' + 2y = \left(\frac{3}{5}e^{3x} - 2Ce^{-2x}\right) + \left(\frac{2}{5}e^{3x} + 2Ce^{-2x}\right) = e^{3x}$.

## Second-Order Linear Homogeneous ODEs (Constant Coefficients)

Consider the equation:
$$
ay'' + by' + cy = 0, \qquad a, b, c \in \mathbb{R},\; a \neq 0.
$$

### Principle of Superposition

If $y_1$ and $y_2$ are both solutions, then for any constants $C_1, C_2$, the linear combination $y = C_1 y_1 + C_2 y_2$ is also a solution, because differentiation is linear:
$$
a(C_1 y_1 + C_2 y_2)'' + b(C_1 y_1 + C_2 y_2)' + c(C_1 y_1 + C_2 y_2) = C_1\underbrace{(ay_1'' + by_1' + cy_1)}_{0} + C_2\underbrace{(ay_2'' + by_2' + cy_2)}_{0} = 0.
$$
By the existence and uniqueness theory for second-order linear ODEs, any two **linearly independent** solutions $y_1, y_2$ (checked by verifying their Wronskian $W(y_1, y_2) = y_1 y_2' - y_1' y_2 \neq 0$) span the entire solution space, giving the general solution $y = C_1 y_1 + C_2 y_2$.

### Characteristic Equation

Because the derivatives of $y$ must cancel as constant multiples of one another, try $y = e^{rx}$ ($r$ constant). Then $y' = re^{rx}$ and $y'' = r^2 e^{rx}$. Substituting into the ODE:
$$
e^{rx}(ar^2 + br + c) = 0.
$$
Since $e^{rx} \neq 0$ for all $x$ (and all $r \in \mathbb{C}$), we obtain the **characteristic equation**:
$$
ar^2 + br + c = 0 \implies r = \frac{-b \pm \sqrt{\Delta}}{2a}, \qquad \Delta = b^2 - 4ac.
$$

There are three cases depending on the sign of $\Delta$:

### Case 1: Two Distinct Real Roots ($\Delta > 0$)

We get two distinct real roots $r_1 \neq r_2$, yielding $y_1 = e^{r_1 x}$ and $y_2 = e^{r_2 x}$. Their Wronskian is:
$$
W(y_1, y_2) = e^{r_1 x}(r_2 e^{r_2 x}) - (r_1 e^{r_1 x})e^{r_2 x} = (r_2 - r_1)e^{(r_1 + r_2)x} \neq 0,
$$
so they are linearly independent. The general solution is:
$$
y(x) = C_1 e^{r_1 x} + C_2 e^{r_2 x}.
$$

### Case 2: Repeated Real Root ($\Delta = 0$)

The characteristic equation has one repeated root $r = -\frac{b}{2a}$, which satisfies both $ar^2 + br + c = 0$ and $2ar + b = 0$. This gives only one solution, $y_1 = e^{rx}$.

To find a second linearly independent solution, use **Reduction of Order**: try $y_2(x) = v(x)e^{rx}$ for an unknown non-constant function $v(x)$. Differentiate via the product rule:
$$
\begin{align}
y_2' &= (v' + rv)e^{rx}, \\
y_2'' &= (v'' + 2rv' + r^2 v)e^{rx}.
\end{align}
$$
Substitute into $ay_2'' + by_2' + cy_2 = 0$ and divide out $e^{rx} \neq 0$:
$$
av'' + \underbrace{(2ar + b)}_{=\,0}v' + \underbrace{(ar^2 + br + c)}_{=\,0}v = 0 \implies av'' = 0.
$$
Since $a \neq 0$, we have $v''(x) = 0$. Integrating twice gives $v(x) = K_1 x + K_2$. Choosing $K_1 = 1, K_2 = 0$ yields the simplest second solution $y_2 = xe^{rx}$. Check its Wronskian:
$$
W(e^{rx}, xe^{rx}) = e^{rx}(e^{rx} + rxe^{rx}) - (re^{rx})(xe^{rx}) = e^{2rx} \neq 0.
$$
Thus the general solution is:
$$
y(x) = (C_1 + C_2 x)e^{rx}.
$$

### Case 3: Complex Conjugate Roots ($\Delta < 0$)

Write $r = \alpha \pm i\beta$, where $\alpha = -\frac{b}{2a} \in \mathbb{R}$ and $\beta = \frac{\sqrt{4ac - b^2}}{2|a|} > 0$. This gives two complex-valued solutions:
$$
z_1(x) = e^{(\alpha + i\beta)x}, \qquad z_2(x) = e^{(\alpha - i\beta)x}.
$$
Using **Euler's formula** (proved above in **Taylor and Maclaurin Series**):
$$
\begin{align}
z_1(x) &= e^{\alpha x} e^{i\beta x} = e^{\alpha x}\big(\cos(\beta x) + i\sin(\beta x)\big), \\
z_2(x) &= e^{\alpha x} e^{-i\beta x} = e^{\alpha x}\big(\cos(\beta x) - i\sin(\beta x)\big).
\end{align}
$$
Since superposition also holds for complex constants, form two **real-valued** solutions:
$$
\begin{align}
y_1(x) &= \frac{z_1(x) + z_2(x)}{2} = e^{\alpha x}\cos(\beta x), \\
y_2(x) &= \frac{z_1(x) - z_2(x)}{2i} = e^{\alpha x}\sin(\beta x).
\end{align}
$$
Check their Wronskian:
$$
\begin{align}
W(y_1, y_2) &= e^{\alpha x}\cos(\beta x) \cdot e^{\alpha x}\big[\alpha\sin(\beta x) + \beta\cos(\beta x)\big] - e^{\alpha x}\big[\alpha\cos(\beta x) - \beta\sin(\beta x)\big] \cdot e^{\alpha x}\sin(\beta x) \\
&= e^{2\alpha x}\big[\beta\cos^2(\beta x) + \beta\sin^2(\beta x)\big] = \beta e^{2\alpha x} \neq 0,
\end{align}
$$
since $\beta > 0$. Therefore, the general real solution is:
$$
y(x) = e^{\alpha x}\big(C_1\cos(\beta x) + C_2\sin(\beta x)\big), \qquad C_1, C_2 \in \mathbb{R}.
$$

## Euler's Method (Numerical Approximation)

*(Tested on AP Calculus BC, Unit 7.)*

Consider a first-order initial value problem that may not have an elementary closed-form solution:
$$
\frac{dy}{dx} = f(x, y), \qquad y(x_0) = y_0.
$$

Pick a fixed step size $h = \Delta x$ so that $x_{n+1} = x_n + h$. Starting at $(x_0, y_0)$, the slope of the solution curve is $f(x_0, y_0)$. Approximate the curve over $[x_0, x_1]$ using its tangent line at $(x_0, y_0)$:
$$
y - y_0 \approx f(x_0, y_0)(x - x_0).
$$
Evaluating at $x = x_1 = x_0 + h$ gives:
$$
y_1 = y_0 + h\,f(x_0, y_0).
$$
Treating $(x_1, y_1)$ as the new starting point and repeating the same tangent-line step produces the recurrence:
$$
\begin{align}
x_{n+1} &= x_n + h, \\
y_{n+1} &= y_n + h\,f(x_n, y_n).
\end{align}
$$

> [!NOTE]
> **Connection to Taylor Series & Over/Underestimation:**
> By Taylor's theorem, $y(x_n + h) = y(x_n) + h y'(x_n) + \frac{h^2}{2}y''(\xi)$, so Euler's method is the 1st-degree Taylor approximation at each step (local error $O(h^2)$ per step; global error $O(h)$ over a fixed interval).
> - If the solution curve is **concave up** ($y'' > 0$), tangent lines lie below the curve, so Euler's method produces an **underestimate**.
> - If the solution curve is **concave down** ($y'' < 0$), tangent lines lie above the curve, so Euler's method produces an **overestimate**.

# Fourier series
## Trigonometric form

### Orthogonality of trigonometric functions
$$
\begin{align}
&\int^{\pi}_{-\pi} \cos nx\,dx = 0, \quad n \in \mathbb{Z^+} \\
&\int^{\pi}_{-\pi} \sin nx\,dx = 0, \quad n \in \mathbb{Z^+} \\
&\int^{\pi}_{-\pi} \sin kx \cdot \cos nx\,dx = 0,\quad k,n \in \mathbb{Z^+} \\
&\int^{\pi}_{-\pi} \cos kx \cdot \cos nx\,dx = 0, \quad k,n \in \mathbb{Z^+};\, k \neq n \\
&\int^{\pi}_{-\pi} \sin kx \cdot \sin nx\,dx = 0, \quad k,n \in \mathbb{Z^+};\, k \neq n
\end{align}
$$
For a periodic function:
$$
f(t) = A \sin(\omega t + \psi)
$$
where $A$ is the amplitude, $\omega$ is the angular frequency and $\psi$ is the initial phase.

We can write the periodic function into the form of:
$$
f(t) = A_0 + \sum\limits^\infty_{n=1} A_n \sin(n \omega t + \psi_n)
$$
where $A_0, A_n, \omega, \psi_n$ are all constants, $t$ is the variable. 
Since $\sin(\alpha + \beta) = \sin \alpha \cos \beta + \cos \alpha \sin \beta$, we can obtain:
$$
f(t) = A_0 + \sum\limits^\infty_{n=1} \left[A_n \sin(\psi_n) \cos(n \omega t) + A_n \cos(\psi_n) \sin(n \omega t) \right]
$$
Let $a_n = A_n \sin(\psi_n), b_n = A_n \cos(\psi_n)$, the expression becomes:

$$
f(t) = A_0 + \sum\limits^\infty_{n=1}\left[a_n \cos(n \omega t) + b_n \sin(n \omega t) \right]
$$
Our goal here becomes to solve for the three constants in the expression which are $A_0$, $a_n$ and $b_n$.

First take $T = 2\pi$ (so $\omega = 1$). For $A_0$, integrate the equation on both sides over $\left[-\pi, \pi\right]$:
$$
\begin{align}
\int^{\pi}_{-\pi} f(t)\,dt &= \int^{\pi}_{-\pi} A_0\,dt + \int^{\pi}_{-\pi} \sum\limits^{\infty}_{n=1}\left[a_n \cos(nt) + b_n \sin(nt)\right] dt \\
\int^{\pi}_{-\pi} f(t)\,dt &= \int^{\pi}_{-\pi} A_0\,dt + 0 \\
\int^{\pi}_{-\pi} f(t)\,dt &= 2\pi A_0 \\
\therefore A_0 &= \frac{1}{2\pi} \int^{\pi}_{-\pi} f(t)\,dt
\end{align}
$$
For $a_k$ ($k \in \mathbb{Z}^+$), multiply $\cos(kt)$ on both sides of the equation, then integrate (by orthogonality, only the $n = k$ term survives):
$$
\begin{align}
f(t) \cdot \cos(kt) &= A_0 \cos(kt) + \sum\limits^{\infty}_{n=1}\left[a_n \cos(nt) \cos(kt) + b_n \sin(nt) \cos(kt)\right] \\
\int^{\pi}_{-\pi} f(t) \cos(kt)\,dt &= A_0 \int^{\pi}_{-\pi} \cos(kt)\,dt + \sum\limits^{\infty}_{n=1}\left[a_n \int^{\pi}_{-\pi} \cos(nt) \cos(kt)\,dt + b_n \int^{\pi}_{-\pi} \sin(nt) \cos(kt)\,dt\right] \\
\int^{\pi}_{-\pi} f(t) \cos(kt)\,dt &= a_k \int^{\pi}_{-\pi} \cos^2(kt)\,dt \\
\int^{\pi}_{-\pi} f(t) \cos(kt)\,dt &= \frac{a_k}{2} \int^{\pi}_{-\pi} \left(1 + \cos(2kt)\right) dt \\
\int^{\pi}_{-\pi} f(t) \cos(kt)\,dt &= \frac{a_k}{2} \left(\int^{\pi}_{-\pi} 1\,dt + \int^{\pi}_{-\pi} \cos(2kt)\,dt\right) \\
\int^{\pi}_{-\pi} f(t) \cos(kt)\,dt &= a_k \pi \\
\therefore a_k &= \frac{1}{\pi} \int^{\pi}_{-\pi} f(t) \cos(kt)\,dt
\end{align}
$$
Similarly, we can also obtain the expression for $b_k$:
$$
b_k = \frac{1}{\pi} \int^{\pi}_{-\pi} f(t) \sin(kt)\,dt
$$
Let $a_0 = 2 A_0 = \frac{1}{\pi}\int^{\pi}_{-\pi}f(t)\,dt$ (so the formula for $a_n$ also holds at $n = 0$). For a general period $T$ with $\omega = \frac{2\pi}{T}$, substituting $u = \omega t$ converts $[-\pi, \pi]$ to any interval $[t_0, t_0 + T]$ of length $T$ and replaces $\frac{1}{\pi}$ with $\frac{2}{T}$:
$$
\therefore f(t) = \frac{a_0}{2} + \sum\limits^{\infty}_{n=1} \left[a_n \cos(n \omega t) + b_n \sin(n \omega t)\right]
$$
where 
$$
a_n = \frac{2}{T} \int^{t_0 + T}_{t_0} f(t) \cos(n \omega t)\,dt \quad (n \ge 0), \qquad b_n = \frac{2}{T} \int^{t_0 + T}_{t_0} f(t) \sin(n \omega t)\,dt \quad (n \ge 1)
$$

## Complex form
From Euler's formula, we can obtain that:
$$
e^{i \theta} = \cos \theta + i \sin \theta
$$
$$
\cos \theta = \frac{e^{i\theta} + e^{-i \theta}}{2}, \qquad \sin \theta = \frac{e^{i\theta} - e^{-i \theta}}{2i}
$$
Substitute the $\cos$ and $\sin$ in the trigonometric form expression above.
Let $c_0 = \frac{a_0}{2}$, $c_n = \frac{a_n - i b_n}{2}$, and $c_{-n} = \frac{a_n + i b_n}{2} = \overline{c_{n}}$ (for real $f$):
$$
f(t) = \sum\limits^{\infty}_{n=-\infty} c_n e^{in\omega t}
$$
which means that the formula of $c_n$ can be written as:
$$
\begin{align}
c_n &= \frac{1}{2}(a_n - i b_n) \\
&= \frac{1}{2}\left(\frac{2}{T}\int^{t_0+T}_{t_0}f(t)\cos(n\omega t)\,dt - i \cdot \frac{2}{T}\int^{t_0+T}_{t_0}f(t)\sin(n\omega t)\,dt\right) \\
&= \frac{1}{T}\int^{t_0+T}_{t_0}f(t) \left[\cos(n \omega t) - i \sin(n\omega t) \right] dt \\
&= \frac{1}{T}\int^{t_0+T}_{t_0}f(t)e^{-i n \omega t}\,dt
\end{align}
$$
*(The same integral also holds for $n = 0$ since $e^0 = 1$, and for $n < 0$ by flipping the sign of $\sin$ in Euler's formula.)*

# Fourier transform
Fourier series deals with periodic functions, but in reality, the signals are not usually periodic.
We let $T \to \infty$, so that the signal appears only once, a non-periodic function.
Since $\Delta \omega = \frac{2\pi}{T}$, when $T \to \infty$, $\Delta \omega \to 0$. Writing $\omega_n = n\Delta\omega$ and integrating over $\left[-\frac{T}{2}, \frac{T}{2}\right]$, rewrite the formula of $c_n$:
$$
c_n = \frac{1}{T}\int^{T/2}_{-T/2}f(t)e^{-i\omega_n t}\,dt
$$
Substitute it into the complex form (with dummy variable $\tau$ inside the integral):
$$
\begin{align}
f(t) &= \sum\limits^{\infty}_{n=-\infty} \frac{1}{T} \left[\int^{T/2}_{-T/2}f(\tau)e^{-i\omega_n \tau}\,d\tau \right]e^{i\omega_n t}\\
&= \sum\limits^{\infty}_{n=-\infty} \frac{\Delta \omega}{2\pi} \left[\int^{T/2}_{-T/2}f(\tau)e^{-i\omega_n \tau}\,d\tau \right]e^{i\omega_n t}\\
&= \frac{1}{2\pi}\int^{\infty}_{-\infty}\left[\int^{\infty}_{-\infty}f(\tau)e^{-i \omega \tau}\,d\tau \right] e^{i \omega t}\,d\omega
\end{align}
$$
*(Assuming $\int_{-\infty}^{\infty} |f(t)|\,dt < \infty$ and passing to the limit heuristically as a Riemann sum.)*

The formula in the brackets is the Fourier transform:
$$
\hat f(\omega) = \int^{\infty}_{-\infty}f(t) e^{-i \omega t}\,dt
$$
So its inverse transform is:
$$
f(t) = \frac{1}{2\pi} \int^{\infty}_{-\infty}\hat f(\omega) e^{i \omega t}\,d\omega
$$
