/**
 * Migration: Create sales table (15 columns)
 */
exports.up = function (knex) {
  return knex.schema.createTable('sales', (table) => {
    table.increments('id')
      .comment('Primary key, auto-incremented unique sale/order ID');

    table.integer('customer_id').unsigned().nullable()
      .references('id').inTable('customers').onDelete('SET NULL')
      .comment('Foreign key linking the sale to the purchasing customer');

    table.integer('product_id').unsigned().nullable()
      .references('id').inTable('products').onDelete('SET NULL')
      .comment('Foreign key linking the sale to the sold product');

    table.integer('user_id').unsigned().nullable()
      .references('id').inTable('users').onDelete('SET NULL')
      .comment('Foreign key linking the sale to the sales rep who processed it');

    table.integer('quantity').notNullable().defaultTo(1)
      .comment('Number of product units included in this sale');

    table.decimal('unit_price', 12, 2).notNullable().defaultTo(0.00)
      .comment('Price per unit of the product at the time of sale');

    table.decimal('discount', 5, 2).notNullable().defaultTo(0.00)
      .comment('Discount percentage applied to this sale (0–100)');

    table.decimal('tax', 5, 2).notNullable().defaultTo(0.00)
      .comment('Tax percentage applied to this sale (0–100)');

    table.decimal('total_amount', 12, 2).notNullable().defaultTo(0.00)
      .comment('Final amount charged after applying discount and tax');

    table.enum('payment_method', ['cash', 'card', 'bank_transfer', 'online', 'other'])
      .notNullable().defaultTo('cash')
      .comment('Method used by the customer to make payment');

    table.enum('payment_status', ['pending', 'paid', 'failed', 'refunded'])
      .notNullable().defaultTo('pending')
      .comment('Current status of the payment for this sale');

    table.enum('order_status', ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'])
      .notNullable().defaultTo('pending')
      .comment('Current fulfillment status of the order');

    table.text('notes').nullable()
      .comment('Optional additional notes or remarks about this sale');

    table.timestamps(true, true);
    // created_at: Timestamp when the sale record was created
    // updated_at: Timestamp of the last modification to the sale record
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists('sales');
};
