"""
Run once to create the required tables in the Aiven MySQL database.
  python db_init.py
"""
from database import db

DDL = [
    # Farmer profile — one row per registered phone number
    """
    CREATE TABLE IF NOT EXISTS farmer_profile (
        phone_no     VARCHAR(10)  NOT NULL PRIMARY KEY,
        name         VARCHAR(120) NOT NULL DEFAULT '',
        state        VARCHAR(80)  NOT NULL DEFAULT '',
        district     VARCHAR(80)  NOT NULL DEFAULT '',
        land_acres   DECIMAL(8,2) NOT NULL DEFAULT 0,
        category     VARCHAR(60)  NOT NULL DEFAULT 'Small Farmer',
        main_crop    VARCHAR(80)  NOT NULL DEFAULT '',
        updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                                  ON UPDATE CURRENT_TIMESTAMP
    )
    """,

    # Crop progress tracker — many crops per farmer
    """
    CREATE TABLE IF NOT EXISTS crop_tracker (
        id           INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
        phone_no     VARCHAR(10)  NOT NULL,
        crop_name    VARCHAR(120) NOT NULL,
        variety      VARCHAR(120) NOT NULL DEFAULT '',
        field_name   VARCHAR(120) NOT NULL DEFAULT '',
        sown_date    DATE         NOT NULL,
        expected_harvest DATE     NULL,
        stage        VARCHAR(60)  NOT NULL DEFAULT 'Sowing',
        health       VARCHAR(20)  NOT NULL DEFAULT 'Good',
        notes        TEXT         NOT NULL DEFAULT '',
        created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT fk_ct_phone FOREIGN KEY (phone_no)
            REFERENCES sign_up_data(phone_no) ON DELETE CASCADE
    )
    """,
]

def run():
    conn = db()
    cur  = conn.cursor()
    try:
        for stmt in DDL:
            cur.execute(stmt)
        conn.commit()
        print("Tables created (or already exist).")
    finally:
        cur.close()
        conn.close()

if __name__ == "__main__":
    run()
