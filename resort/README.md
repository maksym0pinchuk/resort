# 🏝 resort Context

## 🧠 Purpose

`resort` — це **верхньорівневий бізнес-контекст (macro context)**, який моделює діяльність готельно-ресторанного комплексу.

Він об’єднує кілька **внутрішніх підконтекстів**, кожен з яких відповідає за окремий аспект бізнесу.

---

## 🧩 Subcontexts

Контекст `resort` складається з ізольованих підконтекстів:

```txt id="subcontexts"
/resort
  /hotel
  /restaurant
  /spa
  /event
```

---

### 🏨 hotel

Моделює проживання:

* rooms
* stays
* availability
* pricing

---

### 🍽 restaurant

Моделює харчування:

* menu
* orders
* tables / seating
* service flow

---

### 🧖 spa

Моделює сервіси:

* treatments
* schedules
* specialists
* bookings

---

### 🎉 event

Моделює події:

* event booking
* segments
* services aggregation
* timeline

---

## ⚠️ Boundary rules

### 1. Subcontexts ізольовані

```txt id="rule1"
hotel ❌→ restaurant
restaurant ❌→ spa
spa ❌→ event
```

👉 прямі імпорти заборонені

---

### 2. Взаємодія тільки через:

* application layer
* events (signals)
* enterprise kernel (value objects)

---

### 3. Кожен subcontext має власні:

* domain entities
* value objects
* rules
* lifecycle

---

## 🧬 Structure

```txt id="structure"
/resort
  /hotel
    /domain
    /applications
    /spec.js

  /restaurant
    /domain
    /applications
    /spec.js

  /spa
    /domain
    /applications
    /spec.js

  /event
    /domain
    /applications
    /spec.js

  /spec.js   ← aggregate spec (optional)
```

---

## 🔗 Coordination Layer

Контекст `resort` може мати координаційний рівень:

```txt id="coord"
/resort/applications
```

👉 для сценаріїв, які охоплюють кілька підконтекстів:

* event + restaurant
* stay + spa
* package offers

---

## 🧾 Specification

Кожен subcontext має власний:

```txt id="spec"
/resort/<subcontext>/spec.js
```

І опційно:

```txt id="agg"
/resort/spec.js
```

👉 агрегує capabilities / signals для всього resort

---

## 🧭 Design Model

```txt id="model"
resort (macro context)
  ↓
Subcontexts (bounded contexts)
  ↓
Domain models
  ↓
Applications (FSM / workflows)
```

---

## 💡 Key Principle

> resort — це не один домен
> це **система взаємодіючих bounded contexts**

---

## 🚀 Summary

`resort` — це:

> композиція ізольованих бізнес-підконтекстів (hotel, restaurant, spa, event), які разом формують єдиний досвід курорту, але зберігають незалежність моделей
