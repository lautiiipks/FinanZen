import prisma from '../src/lib/prisma.js';

const USER_ID = '00000000-0000-4000-8000-000000000001';

const ACCOUNT_IDS = {
  EFECTIVO: '00000000-0000-4000-8000-000000000101',
  BANCARIA: '00000000-0000-4000-8000-000000000102'
};

const CATEGORY_IDS = {
  SALARIO: '00000000-0000-4000-8000-000000000201',
  FREELANCE: '00000000-0000-4000-8000-000000000202',
  ALIMENTACION: '00000000-0000-4000-8000-000000000203',
  SERVICIOS: '00000000-0000-4000-8000-000000000204',
  TRANSPORTE: '00000000-0000-4000-8000-000000000205'
};

/** Convierte una fecha YYYY-MM-DD a Date en UTC. */
const toUtcDate = (isoDate) => new Date(`${isoDate}T00:00:00.000Z`);

const users = [
  {
    id: USER_ID,
    nombre: 'Usuario Demo',
    email: 'demo@finanzen.app',
    created_at: new Date('2026-01-01T00:00:00.000Z')
  }
];

const accounts = [
  {
    id: ACCOUNT_IDS.EFECTIVO,
    usuario_id: USER_ID,
    nombre: 'Billetera Efectivo',
    tipo: 'efectivo',
    activa: true,
    created_at: new Date('2026-01-01T00:00:00.000Z')
  },
  {
    id: ACCOUNT_IDS.BANCARIA,
    usuario_id: USER_ID,
    nombre: 'Cuenta Bancaria',
    tipo: 'transferencia',
    activa: true,
    created_at: new Date('2026-01-01T00:00:00.000Z')
  }
];

const categories = [
  {
    id: CATEGORY_IDS.SALARIO,
    nombre: 'Salario',
    tipo: 'ingreso',
    activa: true
  },
  {
    id: CATEGORY_IDS.FREELANCE,
    nombre: 'Freelance',
    tipo: 'ingreso',
    activa: true
  },
  {
    id: CATEGORY_IDS.ALIMENTACION,
    nombre: 'Alimentación',
    tipo: 'gasto',
    activa: true
  },
  {
    id: CATEGORY_IDS.SERVICIOS,
    nombre: 'Servicios',
    tipo: 'gasto',
    activa: true
  },
  {
    id: CATEGORY_IDS.TRANSPORTE,
    nombre: 'Transporte',
    tipo: 'gasto',
    activa: true
  }
];

const movements = [
  {
    id: '00000000-0000-4000-8000-000000000301',
    usuario_id: USER_ID,
    cuenta_id: ACCOUNT_IDS.BANCARIA,
    categoria_id: CATEGORY_IDS.SALARIO,
    tipo: 'ingreso',
    monto: '250000.00',
    descripcion: 'Sueldo mensual',
    fecha: toUtcDate('2026-12-01'),
    created_at: new Date('2026-12-01T09:00:00.000Z')
  },
  {
    id: '00000000-0000-4000-8000-000000000302',
    usuario_id: USER_ID,
    cuenta_id: ACCOUNT_IDS.EFECTIVO,
    categoria_id: CATEGORY_IDS.ALIMENTACION,
    tipo: 'gasto',
    monto: '18500.50',
    descripcion: 'Compra supermercado',
    fecha: toUtcDate('2026-12-03'),
    created_at: new Date('2026-12-03T18:30:00.000Z')
  },
  {
    id: '00000000-0000-4000-8000-000000000303',
    usuario_id: USER_ID,
    cuenta_id: ACCOUNT_IDS.BANCARIA,
    categoria_id: CATEGORY_IDS.FREELANCE,
    tipo: 'ingreso',
    monto: '75000.00',
    descripcion: 'Consultoría web',
    fecha: toUtcDate('2026-12-05'),
    created_at: new Date('2026-12-05T14:15:00.000Z')
  },
  {
    id: '00000000-0000-4000-8000-000000000304',
    usuario_id: USER_ID,
    cuenta_id: ACCOUNT_IDS.BANCARIA,
    categoria_id: CATEGORY_IDS.SERVICIOS,
    tipo: 'gasto',
    monto: '32000.00',
    descripcion: 'Factura de internet y luz',
    fecha: toUtcDate('2026-12-08'),
    created_at: new Date('2026-12-08T11:20:00.000Z')
  },
  {
    id: '00000000-0000-4000-8000-000000000305',
    usuario_id: USER_ID,
    cuenta_id: ACCOUNT_IDS.EFECTIVO,
    categoria_id: CATEGORY_IDS.TRANSPORTE,
    tipo: 'gasto',
    monto: '4200.00',
    descripcion: 'Carga tarjeta transporte',
    fecha: toUtcDate('2026-12-10'),
    created_at: new Date('2026-12-10T08:45:00.000Z')
  }
];

async function main() {
  await prisma.$connect();
  await prisma.$transaction(async (tx) => {
    for (const user of users) {
      await tx.usuario.upsert({
        where: { id: user.id },
        update: {
          nombre: user.nombre,
          email: user.email
        },
        create: user
      });
    }

    for (const account of accounts) {
      await tx.cuenta.upsert({
        where: { id: account.id },
        update: {
          usuario_id: account.usuario_id,
          nombre: account.nombre,
          tipo: account.tipo,
          activa: account.activa
        },
        create: account
      });
    }

    for (const category of categories) {
      await tx.categoria.upsert({
        where: { id: category.id },
        update: {
          nombre: category.nombre,
          tipo: category.tipo,
          activa: category.activa
        },
        create: category
      });
    }

    for (const movement of movements) {
      await tx.movimiento.upsert({
        where: { id: movement.id },
        update: {
          usuario_id: movement.usuario_id,
          cuenta_id: movement.cuenta_id,
          categoria_id: movement.categoria_id,
          tipo: movement.tipo,
          monto: movement.monto,
          descripcion: movement.descripcion,
          fecha: movement.fecha
        },
        create: movement
      });
    }
  }, {
    maxWait: 15000,
    timeout: 30000
  });

  console.log('Seed completado con éxito.');
}

main()
  .catch((error) => {
    console.error('Error ejecutando seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
