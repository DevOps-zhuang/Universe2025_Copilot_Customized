import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import productRouter, { resetProducts } from './product';
import { products as seedProducts } from '../seedData';

let app: express.Express;

describe('Product API', () => {
    beforeEach(() => {
        app = express();
        app.use(express.json());
        app.use('/products', productRouter);
        resetProducts();
    });

    // CRUD Operations Tests

    it('should create a new product', async () => {
        const newProduct = {
            productId: 99,
            supplierId: 1,
            name: "Test Product",
            description: "A test product for unit testing",
            price: 29.99,
            sku: "TEST-001",
            unit: "piece",
            imgName: "test.png"
        };
        const response = await request(app).post('/products').send(newProduct);
        expect(response.status).toBe(201);
        expect(response.body).toEqual(newProduct);
        expect(response.body.name).toBe("Test Product");
        expect(response.body.price).toBe(29.99);
    });

    it('should create a product with discount', async () => {
        const newProduct = {
            productId: 100,
            supplierId: 2,
            name: "Discounted Product",
            description: "A product with discount",
            price: 99.99,
            sku: "DISC-001",
            unit: "piece",
            imgName: "discount.png",
            discount: 0.15
        };
        const response = await request(app).post('/products').send(newProduct);
        expect(response.status).toBe(201);
        expect(response.body.discount).toBe(0.15);
    });

    it('should get all products', async () => {
        const response = await request(app).get('/products');
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(seedProducts.length);
        
        // Verify structure of first product
        expect(response.body[0]).toHaveProperty('productId');
        expect(response.body[0]).toHaveProperty('name');
        expect(response.body[0]).toHaveProperty('price');
        expect(response.body[0]).toHaveProperty('supplierId');
    });

    it('should get a product by ID', async () => {
        const response = await request(app).get('/products/1');
        expect(response.status).toBe(200);
        expect(response.body).toEqual(seedProducts[0]);
        expect(response.body.productId).toBe(1);
        expect(response.body.name).toBe(seedProducts[0].name);
    });

    it('should get another product by ID', async () => {
        const response = await request(app).get('/products/2');
        expect(response.status).toBe(200);
        expect(response.body.productId).toBe(2);
    });

    it('should update a product by ID', async () => {
        const updatedProduct = {
            ...seedProducts[0],
            name: 'Updated Product Name',
            price: 149.99,
            description: 'Updated description'
        };
        const response = await request(app).put('/products/1').send(updatedProduct);
        expect(response.status).toBe(200);
        expect(response.body.name).toBe('Updated Product Name');
        expect(response.body.price).toBe(149.99);
        expect(response.body.description).toBe('Updated description');
    });

    it('should update product discount', async () => {
        const updatedProduct = {
            ...seedProducts[0],
            discount: 0.30
        };
        const response = await request(app).put('/products/1').send(updatedProduct);
        expect(response.status).toBe(200);
        expect(response.body.discount).toBe(0.30);
    });

    it('should delete a product by ID', async () => {
        const response = await request(app).delete('/products/1');
        expect(response.status).toBe(204);
        expect(response.body).toEqual({});
        
        // Verify product is actually deleted
        const getResponse = await request(app).get('/products/1');
        expect(getResponse.status).toBe(404);
    });

    // Error Scenarios Tests

    it('should return 404 for non-existing product on GET', async () => {
        const response = await request(app).get('/products/9999');
        expect(response.status).toBe(404);
        expect(response.text).toBe('Product not found');
    });

    it('should return 404 for non-existing product on PUT', async () => {
        const updatedProduct = {
            productId: 9999,
            supplierId: 1,
            name: "Non-existent",
            price: 99.99,
            sku: "NONE-001",
            unit: "piece",
            imgName: "none.png"
        };
        const response = await request(app).put('/products/9999').send(updatedProduct);
        expect(response.status).toBe(404);
        expect(response.text).toBe('Product not found');
    });

    it('should return 404 for non-existing product on DELETE', async () => {
        const response = await request(app).delete('/products/9999');
        expect(response.status).toBe(404);
        expect(response.text).toBe('Product not found');
    });

    // Edge Cases Tests

    it('should handle invalid product ID format', async () => {
        const response = await request(app).get('/products/invalid');
        expect(response.status).toBe(404);
    });

    it('should handle negative product ID', async () => {
        const response = await request(app).get('/products/-1');
        expect(response.status).toBe(404);
    });

    it('should handle zero product ID', async () => {
        const response = await request(app).get('/products/0');
        expect(response.status).toBe(404);
    });

    // Integration Tests

    it('should maintain product count after create and delete', async () => {
        const initialResponse = await request(app).get('/products');
        const initialCount = initialResponse.body.length;

        // Create new product
        const newProduct = {
            productId: 101,
            supplierId: 1,
            name: "Temp Product",
            price: 19.99,
            sku: "TEMP-001",
            unit: "piece",
            imgName: "temp.png"
        };
        await request(app).post('/products').send(newProduct);

        // Verify count increased
        const afterCreateResponse = await request(app).get('/products');
        expect(afterCreateResponse.body.length).toBe(initialCount + 1);

        // Delete product
        await request(app).delete('/products/101');

        // Verify count back to original
        const afterDeleteResponse = await request(app).get('/products');
        expect(afterDeleteResponse.body.length).toBe(initialCount);
    });

    it('should update and retrieve updated product data', async () => {
        const originalResponse = await request(app).get('/products/1');
        const originalName = originalResponse.body.name;

        const updatedProduct = {
            ...originalResponse.body,
            name: 'Completely New Name'
        };
        await request(app).put('/products/1').send(updatedProduct);

        const updatedResponse = await request(app).get('/products/1');
        expect(updatedResponse.body.name).toBe('Completely New Name');
        expect(updatedResponse.body.name).not.toBe(originalName);
    });

    it('should preserve all product properties on update', async () => {
        const originalResponse = await request(app).get('/products/1');
        const originalProduct = originalResponse.body;

        const updatedProduct = {
            ...originalProduct,
            price: 999.99
        };
        await request(app).put('/products/1').send(updatedProduct);

        const updatedResponse = await request(app).get('/products/1');
        expect(updatedResponse.body.productId).toBe(originalProduct.productId);
        expect(updatedResponse.body.supplierId).toBe(originalProduct.supplierId);
        expect(updatedResponse.body.sku).toBe(originalProduct.sku);
        expect(updatedResponse.body.price).toBe(999.99);
    });

    // Data Validation Tests

    it('should handle products with all optional fields', async () => {
        const minimalProduct = {
            productId: 102,
            supplierId: 1,
            name: "Minimal Product",
            price: 9.99,
            sku: "MIN-001",
            unit: "piece",
            imgName: "minimal.png"
        };
        const response = await request(app).post('/products').send(minimalProduct);
        expect(response.status).toBe(201);
        expect(response.body).toEqual(minimalProduct);
    });

    it('should handle products with very long descriptions', async () => {
        const longDescription = 'A'.repeat(1000);
        const productWithLongDesc = {
            productId: 103,
            supplierId: 1,
            name: "Long Desc Product",
            description: longDescription,
            price: 19.99,
            sku: "LONG-001",
            unit: "piece",
            imgName: "long.png"
        };
        const response = await request(app).post('/products').send(productWithLongDesc);
        expect(response.status).toBe(201);
        expect(response.body.description).toBe(longDescription);
    });

    it('should handle products with decimal prices', async () => {
        const decimalProduct = {
            productId: 104,
            supplierId: 1,
            name: "Decimal Product",
            price: 19.95,
            sku: "DEC-001",
            unit: "piece",
            imgName: "decimal.png"
        };
        const response = await request(app).post('/products').send(decimalProduct);
        expect(response.status).toBe(201);
        expect(response.body.price).toBe(19.95);
    });

    it('should handle products with max discount', async () => {
        const maxDiscountProduct = {
            productId: 105,
            supplierId: 1,
            name: "Max Discount Product",
            price: 100.00,
            sku: "MAX-001",
            unit: "piece",
            imgName: "max.png",
            discount: 0.99
        };
        const response = await request(app).post('/products').send(maxDiscountProduct);
        expect(response.status).toBe(201);
        expect(response.body.discount).toBe(0.99);
    });
});
