import Contact from '../models/contactModel.js';
import redisClient from '../config/redis.js';
function contactKey(id) {
    return `contact:${id}`;
}

const CONTACT_KEY = 'contacts';

async function invalidateCache(id) {
    if (!redisClient.isReady) {
        console.error('Redis client is not ready');
        return;
    }
    const keys = id ? [contactKey(id)] : [CONTACT_KEY];
    try {
        await redisClient.del(keys);
    } catch (err) {
        console.error('Error invalidating cache', err);
    }
}
// Get all contacts
export async function getAllContacts() {
    if (redisClient.isReady) {
        try {
            const cachedContacts = await redisClient.get(CONTACT_KEY);
            if (cachedContacts) {
                return JSON.parse(cachedContacts);
            }
        } catch (err) {
            console.error('Error fetching from cache', err);
        }
    }
    let total = await Contact.countDocuments({});
    let limit = parseInt(total);

    try {
        const contacts = await Contact.find().limit(limit);
        const response = {
            success: true,
            data: contacts,
            total: total.toString(),
        };
        if (redisClient.isReady) {
            try {
                await redisClient.set(CONTACT_KEY, JSON.stringify(response), {
                    EX: 300 // 5min
                });
            } catch (err) {
                console.error('Error setting cache', err);
            }
        } 
        return response;
    } catch (err) {
        return { success: false, message: "Contacts not found " + err };
    }
}

// Get contact by Id
export async function getContactById(id) {
    const key = contactKey(id);

    if (redisClient.isReady) {
        try {
            const cached = await redisClient.get(key);
            if (cached !== null) {
                return JSON.parse(cached);
            }
        } catch (err) {
            console.error('Error fetching contact from cache', err);
        }
    }

    try {
        const contact = await Contact.findById(id);
        if (!contact) {
            return { success: false, message: 'Contact not found' };
        }

        const response = { success: true, data: contact };

        if (redisClient.isReady) {
            try {
                await redisClient.set(key, JSON.stringify(response), {
                    expiration: { type: 'EX', value: 300 },
                });
            } catch (err) {
                console.error('Error caching contact', err);
            }
        }

        return response;
    } catch (err) {
        return { success: false, message: 'Error finding contact ' + err };
    }
}

// Add a new contact, returns the added contact
export async function addContact(body) {
    try {
        const contact = new Contact(body);
        await contact.save();
        await invalidateCache();
        return { success: true, data: contact };
    } catch (err) {
        return { success: false, message: "Error adding contact " + err };
    }
}

// Update an existing contact
export async function updateContact(id, name = null, age = null) {
    try {
        const contact = await Contact.findById(id);
        if (!contact) {
            return { success: false, message: "Contact not found" };
        }
        if (name !== null) contact.name = name;
        if (age !== null) contact.age = age;
        await contact.save();
        await invalidateCache(id);
        return { success: true, data: contact };
    } catch (err) {
        return { success: false, message: "Error updating contact " + err };
    }
}


// Remove an existing contact
export async function removeContact(id) {
    try {
        const contact = await Contact.findByIdAndDelete(id);
        if (!contact) {
            return { success: false, message: "Contact not found" };
        }
        await invalidateCache(id);
        return { success: true, message: "Contact deleted successfully" };
    } catch (err) {
        return { success: false, message: "Error deleting contact " + err };
    }
}
