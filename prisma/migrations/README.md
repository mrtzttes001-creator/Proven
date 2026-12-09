# Database migration notes

1. Set DATABASE_URL to a PostgreSQL database.
2. Run npm install.
3. Run npm run db:generate.
4. Create the initial schema migration with npm run db:migrate -- --name init.
5. Apply the append-only trigger SQL below as a subsequent migration, then commit the generated migration directory.

The audit hash chain detects changed, missing, reordered or incorrectly linked events when verified. Hash chaining alone does not prevent a database administrator from rewriting the entire chain. The PostgreSQL trigger below prevents ordinary application credentials from updating or deleting audit rows. Production deployments should additionally use a database role that has INSERT and SELECT, but no UPDATE or DELETE, on the audit table.

SQL to place in a subsequent migration after the initial Prisma migration:

CREATE OR REPLACE FUNCTION prevent_audit_event_mutation()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'AuditEvent rows are append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER audit_event_no_update
BEFORE UPDATE ON "AuditEvent"
FOR EACH ROW EXECUTE FUNCTION prevent_audit_event_mutation();

CREATE TRIGGER audit_event_no_delete
BEFORE DELETE ON "AuditEvent"
FOR EACH ROW EXECUTE FUNCTION prevent_audit_event_mutation();

Do not expose transaction write endpoints until authentication, organization-level authorization, participant identity verification, rate limiting and file-storage access controls are implemented.
