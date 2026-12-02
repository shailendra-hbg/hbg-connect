/* The seed scripts fill the database with demo data and delete what is there first. They must never run against
   staging or production by mistake: with NODE_ENV=production they stop unless ALLOW_DEMO_SEED=yes is set on purpose. */

export function refuseInProduction(script: string) {
  if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_SEED !== "yes") {
    console.error(`Refusing to run ${script}: it replaces data with demo data, and NODE_ENV=production.\n` +
      "For a new server use `npm run db:setup` instead. To seed demo data on purpose, set ALLOW_DEMO_SEED=yes.");
    process.exit(1);
  }
}
