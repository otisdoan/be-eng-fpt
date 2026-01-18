import { DataSource } from 'typeorm';
import { config } from 'dotenv';

config();

const testConnection = async () => {
  const host = process.env.DB_HOST || 'localhost';
  const port = parseInt(process.env.DB_PORT || '5432');
  const username = process.env.DB_USERNAME || 'postgres';
  const password = process.env.DB_PASSWORD || '';
  const database = process.env.DB_DATABASE || 'eng_fpt';

  const dataSource = new DataSource({
    type: 'postgres',
    host,
    port,
    username,
    password,
    database,
  });

  try {
    console.log('🔌 Testing database connection...');
    console.log(`📍 Host: ${host}`);
    console.log(`📍 Port: ${port}`);
    console.log(`📍 Database: ${database}`);
    console.log(`📍 Username: ${username}`);

    await dataSource.initialize();

    console.log('✅ Database connection successful!');
    console.log(
      `📊 PostgreSQL version:`,
      await dataSource.query('SELECT version()'),
    );

    await dataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(error);
    process.exit(1);
  }
};

testConnection();
