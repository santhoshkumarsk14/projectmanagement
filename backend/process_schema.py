import re
import os

backend_dir = r"d:\Files\Constructions\backend"
flyway_dir = os.path.join(backend_dir, "src", "main", "resources", "db", "migration")

backup_sql = os.path.join(backend_dir, "backup.sql")

# 1. Get all table names from V1 to V4
existing_tables = set()
for filename in os.listdir(flyway_dir):
    if filename.endswith(".sql") and filename.startswith("V") and int(filename[1]) < 5:
        with open(os.path.join(flyway_dir, filename), "r", encoding="utf-8") as f:
            content = f.read()
            # Match CREATE TABLE [IF NOT EXISTS] `table_name` or table_name
            matches = re.finditer(r"CREATE TABLE(?:\s+IF\s+NOT\s+EXISTS)?\s+`?(\w+)`?", content, re.IGNORECASE)
            for m in matches:
                existing_tables.add(m.group(1).lower())

print("Existing tables:", existing_tables)

# 2. Parse backup.sql blocks
with open(backup_sql, "r", encoding="utf-8") as f:
    backup_content = f.read()

# Replace binary(16) -> CHAR(36), bit -> BOOLEAN, float(53) -> DOUBLE
backup_content = backup_content.replace("binary(16)", "CHAR(36)")
backup_content = backup_content.replace("    is_deleted bit,\n", "    is_deleted BOOLEAN DEFAULT FALSE,\n")
backup_content = backup_content.replace(" bit", " BOOLEAN")
backup_content = backup_content.replace("float(53)", "DOUBLE")

# Split into statements
statements = backup_content.split(";")
missing_statements = []

for stmt in statements:
    stmt = stmt.strip()
    if not stmt:
        continue
    
    if stmt.lower().startswith("create table"):
        match = re.search(r"create table\s+(\w+)", stmt, re.IGNORECASE)
        if match:
            table_name = match.group(1).lower()
            if table_name not in existing_tables:
                print(f"Adding CREATE TABLE for missing table: {table_name}")
                missing_statements.append(stmt + ";")
    elif stmt.lower().startswith("alter table"):
        match = re.search(r"alter table\s+(\w+)", stmt, re.IGNORECASE)
        if match:
            table_name = match.group(1).lower()
            if table_name not in existing_tables:
                # Add it, but wait, some foreign keys reference existing tables. 
                # Foreign key statements affect the *source* table. 
                # Since the source table is missing_tables, we add it. 
                missing_statements.append(stmt + ";")
            else:
                # If the source table exists, we don't alter it, assuming it was already correct.
                pass

v5_path = os.path.join(flyway_dir, "V5__Billing_Schema_Update.sql")
with open(v5_path, "w", encoding="utf-8") as f:
    f.write("-- Auto-generated missing tables from Hibernate\n\n")
    f.write("\n\n".join(missing_statements))

print(f"Wrote {len(missing_statements)} statements to {v5_path}")
