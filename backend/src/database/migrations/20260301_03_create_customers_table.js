/**
 * Migration: Create customers table (15 columns)
 */
exports.up = function (knex) {
  return knex.schema.createTable('customers', (table) => {
    table.increments('id')
      .comment('Primary key, auto-incremented unique customer ID');

    table.integer('company_id').unsigned().nullable()
      .references('id').inTable('companies').onDelete('SET NULL')
      .comment('Foreign key linking the customer to their associated company');

    table.string('first_name', 100).notNullable()
      .comment('Customer\'s first name');

    table.string('last_name', 100).notNullable()
      .comment('Customer\'s last name');

    table.string('email', 191).notNullable().unique()
      .comment('Customer\'s unique email address for communication and login (max 191 chars for MySQL utf8mb4 index limit)');

    table.string('phone', 20).nullable()
      .comment('Customer\'s primary contact phone number');

    table.text('address').nullable()
      .comment('Customer\'s full residential or billing address');

    table.string('city', 100).nullable()
      .comment('City in which the customer resides');

    table.string('country', 100).nullable()
      .comment('Country of residence for the customer');

    table.date('date_of_birth').nullable()
      .comment('Customer\'s date of birth for age verification and offers');

    table.enum('gender', ['male', 'female', 'other', 'prefer_not_to_say']).nullable()
      .comment('Customer\'s self-identified gender for personalization');

    table.integer('loyalty_points').notNullable().defaultTo(0)
      .comment('Accumulated loyalty reward points earned by the customer');

    table.boolean('is_active').notNullable().defaultTo(true)
      .comment('Flag indicating whether the customer account is currently active');

    table.timestamps(true, true);
    // created_at: Timestamp when the customer record was first created
    // updated_at: Timestamp of the most recent update to the customer record
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('customers');
};
