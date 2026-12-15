# MODELO DE DATOS — FinanZen (MVP)
PostgreSQL · Entidad principal: movimiento

ENUMS
  tipo_movimiento  : 'ingreso' | 'gasto'
  tipo_cuenta      : 'efectivo' | 'transferencia'
  tipo_categoria   : 'ingreso' | 'gasto'
  estado_obligacion: 'pendiente' | 'pagada'

ENTIDADES

usuario
  id                 uuid          PK
  nombre             text          NOT NULL
  email              text          UNIQUE NOT NULL
  created_at         timestamptz   DEFAULT now()

cuenta
  id                 uuid          PK
  usuario_id         uuid          FK → usuario.id  ON DELETE CASCADE  NOT NULL
  nombre             text          NOT NULL
  tipo               tipo_cuenta   NOT NULL
  activa             boolean       NOT NULL DEFAULT true
  created_at         timestamptz   DEFAULT now()

categoria
  id                 uuid          PK
  nombre             text          NOT NULL
  tipo               tipo_categoria NOT NULL
  activa             boolean       NOT NULL DEFAULT true

movimiento ⭐ PRINCIPAL
  id                 uuid             PK
  usuario_id         uuid             FK → usuario.id  ON DELETE CASCADE  NOT NULL
  cuenta_id          uuid             FK → cuenta.id  NOT NULL
  categoria_id       uuid             FK → categoria.id  NOT NULL
  tipo               tipo_movimiento  NOT NULL
  monto              numeric(12,2)    NOT NULL CHECK (monto > 0)
  descripcion        text
  fecha              date             NOT NULL
  created_at         timestamptz      DEFAULT now()

obligacion
  id                 uuid              PK
  usuario_id         uuid              FK → usuario.id  ON DELETE CASCADE  NOT NULL
  nombre             text              NOT NULL
  monto              numeric(12,2)     NOT NULL CHECK (monto > 0)
  fecha_vencimiento  date              NOT NULL
  estado             estado_obligacion NOT NULL DEFAULT 'pendiente'
  fecha_pago         date
  movimiento_pago_id uuid              FK → movimiento.id  ON DELETE SET NULL  NULL
  created_at         timestamptz       DEFAULT now()

RELACIONES
  usuario    1 ── N  cuenta
  usuario    1 ── N  movimiento
  usuario    1 ── N  obligacion
  cuenta     1 ── N  movimiento
  categoria  1 ── N  movimiento
  movimiento 1 ── 0..1 obligacion  (movimiento asociado al pago de una obligación)

CÁLCULOS DERIVADOS (NO SE ALMACENAN)

  dinero_total =
    SUM(ingresos) - SUM(gastos)

  obligaciones_pendientes =
    SUM(obligaciones WHERE estado = 'pendiente')

  saldo_disponible =
    dinero_total - obligaciones_pendientes

  saldo_por_cuenta =
    SUM(ingresos por cuenta) - SUM(gastos por cuenta)

REGLAS DE NEGOCIO
  - Solo las obligaciones pendientes descuentan del saldo disponible.
  - Al marcar una obligación como pagada se registra un movimiento de tipo 'gasto' asociado.
  - El monto del movimiento de pago debe coincidir con el monto de la obligación.
  - Los saldos se calculan mediante consultas, no se guardan como valores independientes.
  - Las categorías deben coincidir con el tipo de movimiento.
  - Los datos financieros deben pertenecer al usuario autenticado.