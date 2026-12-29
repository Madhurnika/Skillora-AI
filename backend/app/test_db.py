from app.database import engine

try:
    with engine.connect() as connection:
        result = connection.exec_driver_sql("SELECT version();")
        print("\n[OK] PostgreSQL connection successful!")
        print(result.fetchone()[0])

except Exception as e:
    print("\n[ERROR] Connection failed!")
    print(e)
