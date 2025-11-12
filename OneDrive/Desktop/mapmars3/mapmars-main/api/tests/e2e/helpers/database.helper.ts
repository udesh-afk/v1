/**
 * Database Helper for Playwright Tests
 * Provides database seeding and reset utilities
 */

import { execSync } from 'node:child_process';

/**
 * Reset database and seed with demo data
 */
export async function resetDatabaseWithDemoData(): Promise<void> {
  console.log('🗄️  Resetting database with demo data...');
  execSync('php artisan migrate:fresh --force', { stdio: 'inherit' });
  execSync('php artisan db:seed --class=DemoIndiaSeeder --no-interaction', { stdio: 'inherit' });
  console.log('✅ Database reset complete');
}

/**
 * Run only migrations
 */
export async function runMigrations(): Promise<void> {
  console.log('🗄️  Running migrations...');
  execSync('php artisan migrate --force', { stdio: 'inherit' });
  console.log('✅ Migrations complete');
}

/**
 * Clear application cache
 */
export async function clearCache(): Promise<void> {
  execSync('php artisan cache:clear', { stdio: 'inherit' });
  execSync('php artisan config:clear', { stdio: 'inherit' });
  execSync('php artisan view:clear', { stdio: 'inherit' });
}

/**
 * Seed specific seeder
 */
export async function seedDatabase(seederClass: string): Promise<void> {
  console.log(`🌱 Seeding ${seederClass}...`);
  execSync(`php artisan db:seed --class=${seederClass} --no-interaction`, { stdio: 'inherit' });
  console.log(`✅ Seeding complete`);
}


