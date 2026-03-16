
import axios from 'axios';

const BASE_URL = 'http://localhost:8080/api/auth';

const api = axios.create({
    baseURL: BASE_URL,
    validateStatus: () => true // Don't throw on error status
});

async function runTests() {
    console.log('Starting API Regression Tests...');

    // 1. Health Check
    try {
        console.log('\nTesting Health Check...');
        const healthRes = await api.get('/health');
        console.log(`Status: ${healthRes.status}`);
        console.log('Response:', healthRes.data);
    } catch (error) {
        console.error('Health Check Failed:', error.message);
    }

    // 2. Register
    const timestamp = Date.now();
    const testUser = {
        firstName: 'Test',
        lastName: `User ${timestamp}`,
        email: `test${timestamp}@example.com`,
        password: 'Password123!',
        phone: `1234567890`,
        role: 'ORG_ADMIN',
        organizationName: `Test Org ${timestamp}`,
        country: 'SG'
    };

    let authToken = '';

    try {
        console.log('\nTesting Registration...');
        const registerRes = await api.post('/register', testUser);
        console.log(`Status: ${registerRes.status}`);
        console.log('Response:', registerRes.data);

        if (registerRes.status === 200 || registerRes.status === 201) {
            console.log('Registration Successful');
        } else {
            console.log('Registration Failed');
        }
    } catch (error) {
        console.error('Registration Error:', error.message);
    }

    // 3. Login
    try {
        console.log('\nTesting Login...');
        const loginRes = await api.post('/login', {
            email: testUser.email,
            password: testUser.password
        });
        console.log(`Status: ${loginRes.status}`);
        // console.log('Response:', loginRes.data);

        if (loginRes.status === 200 && loginRes.data.accessToken) {
            console.log('Login Successful');
            authToken = loginRes.data.accessToken;
        } else {
            console.log('Login Failed');
        }
    } catch (error) {
        console.error('Login Error:', error.message);
    }

    // 4. Protected Route (Me)
    if (authToken) {
        try {
            console.log('\nTesting Protected Route /me ...');
            const meRes = await api.get('/me', {
                headers: { Authorization: `Bearer ${authToken}` }
            });
            console.log(`Status: ${meRes.status}`);
            console.log('Response:', meRes.data);

            if (meRes.status === 200) {
                console.log('Protected Route Access Successful');
            } else {
                console.log('Protected Route Access Failed');
            }
        } catch (error) {
            console.error('Protected Route Error:', error.message);
        }

        const authHeader = { headers: { Authorization: `Bearer ${authToken}` } };
        const BASE_API_URL = 'http://localhost:8080/api';

        // 5. Dashboard Stats
        try {
            console.log('\nTesting Dashboard Stats...');
            const statsRes = await axios.get(`${BASE_API_URL}/dashboard/stats`, authHeader);
            console.log(`Status: ${statsRes.status}`);
            console.log('Stats Response:', JSON.stringify(statsRes.data).substring(0, 100) + '...');
        } catch (error) {
            console.error('Dashboard Stats Error:', error.message);
        }

        // 6. Inventory
        try {
            console.log('\nTesting Inventory List...');
            const invRes = await axios.get(`${BASE_API_URL}/inventory`, authHeader);
            console.log(`Status: ${invRes.status}`);
            console.log(`Items found: ${invRes.data ? invRes.data.length : 0}`);
        } catch (error) {
            console.error('Inventory Error:', error.message);
        }

        // 7. Projects
        try {
            console.log('\nTesting Project List...');
            const projRes = await axios.get(`${BASE_API_URL}/projects`, authHeader);
            console.log(`Status: ${projRes.status}`);
            console.log(`Projects found: ${projRes.data ? projRes.data.length : 0}`);
        } catch (error) {
            console.error('Projects Error:', error.message);
        }

    } else {
        console.log('\nSkipping Protected Route and Feature tests (No token)');
    }
}

runTests();
