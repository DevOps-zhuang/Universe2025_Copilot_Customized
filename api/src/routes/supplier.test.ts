import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import supplierRouter, { resetSuppliers } from './supplier';
import { suppliers as seedSuppliers } from '../seedData';

let app: express.Express;

describe('Supplier API', () => {
    beforeEach(() => {
        app = express();
        app.use(express.json());
        app.use('/suppliers', supplierRouter);
        resetSuppliers();
    });

    // CRUD Operations Tests

    it('should create a new supplier', async () => {
        const newSupplier = {
            supplierId: 4,
            name: "Test Supplier Co.",
            description: "A test supplier for unit testing",
            contactPerson: "John Tester",
            email: "john@testsupplier.com",
            phone: "555-0999"
        };
        const response = await request(app).post('/suppliers').send(newSupplier);
        expect(response.status).toBe(201);
        expect(response.body).toEqual(newSupplier);
        expect(response.body.name).toBe("Test Supplier Co.");
        expect(response.body.email).toBe("john@testsupplier.com");
    });

    it('should create a supplier with all fields', async () => {
        const newSupplier = {
            supplierId: 5,
            name: "Complete Supplier Inc.",
            description: "Supplier with all fields filled",
            contactPerson: "Jane Complete",
            email: "jane@complete.com",
            phone: "555-1234"
        };
        const response = await request(app).post('/suppliers').send(newSupplier);
        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('supplierId');
        expect(response.body).toHaveProperty('name');
        expect(response.body).toHaveProperty('description');
        expect(response.body).toHaveProperty('contactPerson');
        expect(response.body).toHaveProperty('email');
        expect(response.body).toHaveProperty('phone');
    });

    it('should get all suppliers', async () => {
        const response = await request(app).get('/suppliers');
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBe(seedSuppliers.length);
        
        // Verify structure of first supplier
        expect(response.body[0]).toHaveProperty('supplierId');
        expect(response.body[0]).toHaveProperty('name');
        expect(response.body[0]).toHaveProperty('description');
        expect(response.body[0]).toHaveProperty('contactPerson');
        expect(response.body[0]).toHaveProperty('email');
        expect(response.body[0]).toHaveProperty('phone');
    });

    it('should verify all seed suppliers are returned', async () => {
        const response = await request(app).get('/suppliers');
        expect(response.status).toBe(200);
        response.body.forEach((supplier: any, index: number) => {
            expect(supplier).toMatchObject(seedSuppliers[index]);
        });
    });

    it('should get a supplier by ID', async () => {
        const response = await request(app).get('/suppliers/1');
        expect(response.status).toBe(200);
        expect(response.body).toEqual(seedSuppliers[0]);
        expect(response.body.supplierId).toBe(1);
        expect(response.body.name).toBe(seedSuppliers[0].name);
    });

    it('should get second supplier by ID', async () => {
        const response = await request(app).get('/suppliers/2');
        expect(response.status).toBe(200);
        expect(response.body.supplierId).toBe(2);
        expect(response.body).toEqual(seedSuppliers[1]);
    });

    it('should get third supplier by ID', async () => {
        const response = await request(app).get('/suppliers/3');
        expect(response.status).toBe(200);
        expect(response.body.supplierId).toBe(3);
        expect(response.body).toEqual(seedSuppliers[2]);
    });

    it('should update a supplier by ID', async () => {
        const updatedSupplier = {
            ...seedSuppliers[0],
            name: 'Updated Supplier Name',
            contactPerson: 'New Contact Person',
            email: 'newemail@updated.com'
        };
        const response = await request(app).put('/suppliers/1').send(updatedSupplier);
        expect(response.status).toBe(200);
        expect(response.body.name).toBe('Updated Supplier Name');
        expect(response.body.contactPerson).toBe('New Contact Person');
        expect(response.body.email).toBe('newemail@updated.com');
    });

    it('should update supplier phone number', async () => {
        const updatedSupplier = {
            ...seedSuppliers[0],
            phone: '555-9999'
        };
        const response = await request(app).put('/suppliers/1').send(updatedSupplier);
        expect(response.status).toBe(200);
        expect(response.body.phone).toBe('555-9999');
    });

    it('should update supplier description', async () => {
        const updatedSupplier = {
            ...seedSuppliers[0],
            description: 'Completely new description for this supplier'
        };
        const response = await request(app).put('/suppliers/1').send(updatedSupplier);
        expect(response.status).toBe(200);
        expect(response.body.description).toBe('Completely new description for this supplier');
    });

    it('should delete a supplier by ID', async () => {
        const response = await request(app).delete('/suppliers/1');
        expect(response.status).toBe(204);
        expect(response.body).toEqual({});
        
        // Verify supplier is actually deleted
        const getResponse = await request(app).get('/suppliers/1');
        expect(getResponse.status).toBe(404);
    });

    it('should delete second supplier by ID', async () => {
        const response = await request(app).delete('/suppliers/2');
        expect(response.status).toBe(204);
        
        // Verify deletion
        const getResponse = await request(app).get('/suppliers/2');
        expect(getResponse.status).toBe(404);
    });

    // Error Scenarios Tests

    it('should return 404 for non-existing supplier on GET', async () => {
        const response = await request(app).get('/suppliers/9999');
        expect(response.status).toBe(404);
        expect(response.text).toBe('Supplier not found');
    });

    it('should return 404 for non-existing supplier on PUT', async () => {
        const updatedSupplier = {
            supplierId: 9999,
            name: "Non-existent",
            description: "Does not exist",
            contactPerson: "Nobody",
            email: "none@nowhere.com",
            phone: "000-0000"
        };
        const response = await request(app).put('/suppliers/9999').send(updatedSupplier);
        expect(response.status).toBe(404);
        expect(response.text).toBe('Supplier not found');
    });

    it('should return 404 for non-existing supplier on DELETE', async () => {
        const response = await request(app).delete('/suppliers/9999');
        expect(response.status).toBe(404);
        expect(response.text).toBe('Supplier not found');
    });

    // Edge Cases Tests

    it('should handle invalid supplier ID format', async () => {
        const response = await request(app).get('/suppliers/invalid');
        expect(response.status).toBe(404);
    });

    it('should handle negative supplier ID', async () => {
        const response = await request(app).get('/suppliers/-1');
        expect(response.status).toBe(404);
    });

    it('should handle zero supplier ID', async () => {
        const response = await request(app).get('/suppliers/0');
        expect(response.status).toBe(404);
    });

    it('should handle very large supplier ID', async () => {
        const response = await request(app).get('/suppliers/999999999');
        expect(response.status).toBe(404);
    });

    // Integration Tests

    it('should maintain supplier count after create and delete', async () => {
        const initialResponse = await request(app).get('/suppliers');
        const initialCount = initialResponse.body.length;

        // Create new supplier
        const newSupplier = {
            supplierId: 10,
            name: "Temp Supplier",
            description: "Temporary supplier",
            contactPerson: "Temp Person",
            email: "temp@temp.com",
            phone: "555-0000"
        };
        await request(app).post('/suppliers').send(newSupplier);

        // Verify count increased
        const afterCreateResponse = await request(app).get('/suppliers');
        expect(afterCreateResponse.body.length).toBe(initialCount + 1);

        // Delete supplier
        await request(app).delete('/suppliers/10');

        // Verify count back to original
        const afterDeleteResponse = await request(app).get('/suppliers');
        expect(afterDeleteResponse.body.length).toBe(initialCount);
    });

    it('should update and retrieve updated supplier data', async () => {
        const originalResponse = await request(app).get('/suppliers/1');
        const originalName = originalResponse.body.name;

        const updatedSupplier = {
            ...originalResponse.body,
            name: 'Brand New Name'
        };
        await request(app).put('/suppliers/1').send(updatedSupplier);

        const updatedResponse = await request(app).get('/suppliers/1');
        expect(updatedResponse.body.name).toBe('Brand New Name');
        expect(updatedResponse.body.name).not.toBe(originalName);
    });

    it('should preserve all supplier properties on update', async () => {
        const originalResponse = await request(app).get('/suppliers/1');
        const originalSupplier = originalResponse.body;

        const updatedSupplier = {
            ...originalSupplier,
            description: 'Updated description only'
        };
        await request(app).put('/suppliers/1').send(updatedSupplier);

        const updatedResponse = await request(app).get('/suppliers/1');
        expect(updatedResponse.body.supplierId).toBe(originalSupplier.supplierId);
        expect(updatedResponse.body.name).toBe(originalSupplier.name);
        expect(updatedResponse.body.contactPerson).toBe(originalSupplier.contactPerson);
        expect(updatedResponse.body.email).toBe(originalSupplier.email);
        expect(updatedResponse.body.phone).toBe(originalSupplier.phone);
        expect(updatedResponse.body.description).toBe('Updated description only');
    });

    it('should handle multiple sequential creates', async () => {
        const supplier1 = {
            supplierId: 11,
            name: "Supplier One",
            description: "First supplier",
            contactPerson: "Person One",
            email: "one@test.com",
            phone: "555-0001"
        };
        const supplier2 = {
            supplierId: 12,
            name: "Supplier Two",
            description: "Second supplier",
            contactPerson: "Person Two",
            email: "two@test.com",
            phone: "555-0002"
        };

        const response1 = await request(app).post('/suppliers').send(supplier1);
        const response2 = await request(app).post('/suppliers').send(supplier2);

        expect(response1.status).toBe(201);
        expect(response2.status).toBe(201);

        const allSuppliersResponse = await request(app).get('/suppliers');
        expect(allSuppliersResponse.body.length).toBe(seedSuppliers.length + 2);
    });

    it('should handle multiple sequential updates', async () => {
        const update1 = { ...seedSuppliers[0], name: 'First Update' };
        const update2 = { ...update1, name: 'Second Update' };

        await request(app).put('/suppliers/1').send(update1);
        const response = await request(app).put('/suppliers/1').send(update2);

        expect(response.status).toBe(200);
        expect(response.body.name).toBe('Second Update');
    });

    // Data Validation Tests

    it('should handle suppliers with very long names', async () => {
        const longName = 'A'.repeat(200);
        const supplierWithLongName = {
            supplierId: 13,
            name: longName,
            description: "Supplier with long name",
            contactPerson: "Test Person",
            email: "test@long.com",
            phone: "555-1111"
        };
        const response = await request(app).post('/suppliers').send(supplierWithLongName);
        expect(response.status).toBe(201);
        expect(response.body.name).toBe(longName);
    });

    it('should handle suppliers with very long descriptions', async () => {
        const longDescription = 'B'.repeat(500);
        const supplierWithLongDesc = {
            supplierId: 14,
            name: "Long Description Supplier",
            description: longDescription,
            contactPerson: "Test Person",
            email: "test@desc.com",
            phone: "555-2222"
        };
        const response = await request(app).post('/suppliers').send(supplierWithLongDesc);
        expect(response.status).toBe(201);
        expect(response.body.description).toBe(longDescription);
    });

    it('should handle suppliers with various phone formats', async () => {
        const supplierWithPhone = {
            supplierId: 15,
            name: "Phone Test Supplier",
            description: "Testing phone formats",
            contactPerson: "Phone Tester",
            email: "phone@test.com",
            phone: "+1-555-123-4567"
        };
        const response = await request(app).post('/suppliers').send(supplierWithPhone);
        expect(response.status).toBe(201);
        expect(response.body.phone).toBe("+1-555-123-4567");
    });

    it('should handle suppliers with various email formats', async () => {
        const supplierWithEmail = {
            supplierId: 16,
            name: "Email Test Supplier",
            description: "Testing email formats",
            contactPerson: "Email Tester",
            email: "test.user+tag@example.co.uk",
            phone: "555-3333"
        };
        const response = await request(app).post('/suppliers').send(supplierWithEmail);
        expect(response.status).toBe(201);
        expect(response.body.email).toBe("test.user+tag@example.co.uk");
    });

    it('should handle suppliers with special characters in contact person name', async () => {
        const supplierWithSpecialChars = {
            supplierId: 17,
            name: "Special Chars Supplier",
            description: "Testing special characters",
            contactPerson: "O'Brien-Smith Jr.",
            email: "special@test.com",
            phone: "555-4444"
        };
        const response = await request(app).post('/suppliers').send(supplierWithSpecialChars);
        expect(response.status).toBe(201);
        expect(response.body.contactPerson).toBe("O'Brien-Smith Jr.");
    });
});
