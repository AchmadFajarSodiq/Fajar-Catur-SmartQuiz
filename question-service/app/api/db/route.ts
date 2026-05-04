import { NextResponse } from "next/server";
import { Pool } from "pg";

export const runtime = "nodejs";

const serviceName = "question-service";
const connectionString = process.env.DATABASE_URL;

const pool = connectionString
  ? new Pool({
      connectionString,
      ssl: {
        rejectUnauthorized: false,
      },
    })
  : null;

export async function GET() {
  if (!pool) {
    return NextResponse.json(
      {
        ok: false,
        service: serviceName,
        message: "DATABASE_URL is not configured",
      },
      { status: 500 },
    );
  }

  try {
    const result = await pool.query<{
      database_time: Date;
      database_name: string;
      database_user: string;
    }>(
      "select now() as database_time, current_database() as database_name, current_user as database_user",
    );

    return NextResponse.json({
      ok: true,
      service: serviceName,
      databaseTime: result.rows[0].database_time,
      databaseName: result.rows[0].database_name,
      databaseUser: result.rows[0].database_user,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        service: serviceName,
        message: error instanceof Error ? error.message : "Database query failed",
      },
      { status: 500 },
    );
  }
}
