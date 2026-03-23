/**
 * Migration: Create users table
 */
exports.up = function (knex) {
  return knex.schema.createTable('users', (table) => {
    table.increments('id')
      .comment('Primary key, auto-incremented unique user ID');

    table.string('first_name', 100).notNullable()
      .comment('User\'s first name');

    table.string('last_name', 100).notNullable()
      .comment('User\'s last name');

    table.string('email', 191).notNullable().unique()
      .comment('Unique email address used for login and communication (max 191 chars for MySQL utf8mb4 index limit)');

    table.string('password_hash', 255).notNullable()
      .comment('Bcrypt hashed password, never stored as plain text');

    table.enum('role', ['admin', 'manager', 'sales_rep', 'viewer'])
      .notNullable().defaultTo('viewer')
      .comment('Access role controlling permissions within the application');

    table.string('phone', 20).nullable()
      .comment('User\'s contact phone number');

    table.string('avatar_url', 500).nullable()
      .comment('URL to the user\'s profile picture');

    table.boolean('is_active').notNullable().defaultTo(true)
      .comment('Soft flag to enable or disable the user account');

    table.boolean('is_verified').notNullable().defaultTo(false)
      .comment('Whether the user has verified their email address');

    table.timestamp('last_login_at').nullable()
      .comment('Timestamp of the user\'s most recent successful login');

    table.timestamps(true, true);
    // created_at: Timestamp when the user record was created
    // updated_at: Timestamp of the last update to the user record

    table.timestamp('deleted_at').nullable()
      .comment('Soft-delete timestamp; NULL means the user is active');
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('users');
};
