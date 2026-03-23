/**
 * Migration: Create products table (15 columns)
 */
exports.up = function (knex) {
  return knex.schema.createTable('products', (table) => {
    table.increments('id')
      .comment('Primary key, auto-incremented unique product ID');

    table.integer('company_id').unsigned().nullable()
      .references('id').inTable('companies').onDelete('SET NULL')
      .comment('Foreign key linking the product to its owning company');

    table.string('name', 255).notNullable()
      .comment('Display name of the product shown to customers');

    table.text('description').nullable()
      .comment('Detailed description of the product, its features and usage');

    table.string('sku', 100).notNullable().unique()
      .comment('Stock Keeping Unit — unique identifier for inventory tracking');

    table.string('category', 150).nullable()
      .comment('Category or classification the product belongs to');

    table.decimal('price', 12, 2).notNullable().defaultTo(0.00)
      .comment('Retail selling price of the product in base currency');

    table.decimal('cost_price', 12, 2).notNullable().defaultTo(0.00)
      .comment('Cost of acquiring or manufacturing the product');

    table.integer('stock_quantity').notNullable().defaultTo(0)
      .comment('Current number of units available in inventory');

    table.string('unit', 50).nullable()
      .comment('Unit of measurement for the product (e.g. kg, pcs, litre)');

    table.string('image_url', 500).nullable()
      .comment('URL to the primary product image for display purposes');

    table.boolean('is_active').notNullable().defaultTo(true)
      .comment('Flag indicating whether the product is visible and purchasable');

    table.boolean('is_featured').notNullable().defaultTo(false)
      .comment('Flag to highlight the product on featured or promotional sections');

    table.timestamps(true, true);
    // created_at: Timestamp when the product record was created
    // updated_at: Timestamp of the last update made to the product record
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('products');
};
