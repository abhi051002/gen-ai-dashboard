/**
 * Migration: Create companies table (15 columns)
 */
exports.up = function (knex) {
  return knex.schema.createTable('companies', (table) => {
    table.increments('id')
      .comment('Primary key, auto-incremented unique company ID');

    table.string('name', 255).notNullable()
      .comment('Official registered name of the company');

    table.string('email', 191).notNullable().unique()
      .comment('Primary contact email address for the company (max 191 chars for MySQL utf8mb4 index limit)');

    table.string('phone', 20).nullable()
      .comment('Main contact phone number of the company');

    table.text('address').nullable()
      .comment('Full street address of the company\'s headquarters');

    table.string('city', 100).nullable()
      .comment('City where the company is located');

    table.string('state', 100).nullable()
      .comment('State or province where the company is located');

    table.string('country', 100).nullable()
      .comment('Country where the company is registered or headquartered');

    table.string('zip_code', 20).nullable()
      .comment('Postal or ZIP code for the company\'s address');

    table.string('industry', 150).nullable()
      .comment('Industry or business sector the company operates in');

    table.string('website', 500).nullable()
      .comment('Official website URL of the company');

    table.string('logo_url', 500).nullable()
      .comment('URL to the company\'s logo image');

    table.string('tax_id', 100).nullable()
      .comment('Government-issued tax identification number of the company');

    table.boolean('is_active').notNullable().defaultTo(true)
      .comment('Flag indicating whether the company account is active');

    table.timestamps(true, true);
    // created_at: Timestamp when the company record was created
    // updated_at: Timestamp of the last modification to the company record
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('companies');
};
