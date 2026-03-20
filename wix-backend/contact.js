import wixData from 'wix-data';
import { badRequest, ok, serverError } from 'wix-http-functions';

const COLLECTION_NAME = 'ContactMessages';

function normalizeString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function post_createContactMessage(request) {
  try {
    const body = await request.body.json();

    const firstName = normalizeString(body.firstName);
    const lastName = normalizeString(body.lastName);
    const email = normalizeString(body.email).toLowerCase();
    const phone = normalizeString(body.phone);
    const message = normalizeString(body.message);
    const userId = normalizeString(body.userId);

    if (!firstName || !lastName || !email || !message) {
      return badRequest({
        status: 'error',
        message: 'firstName, lastName, email and message are required.',
      });
    }

    if (!isValidEmail(email)) {
      return badRequest({
        status: 'error',
        message: 'Invalid email format.',
      });
    }

    if (message.length < 10 || message.length > 2000) {
      return badRequest({
        status: 'error',
        message: 'Message must be between 10 and 2000 characters.',
      });
    }

    const payload = {
      firstName,
      lastName,
      email,
      phone,
      message,
      userId: userId || null,
      status: 'new',
      source: 'website',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const inserted = await wixData.insert(COLLECTION_NAME, payload);

    return ok({
      status: 'success',
      message: 'Contact message created successfully.',
      contactId: inserted._id,
      createdAt: inserted.createdAt,
    });
  } catch (error) {
    return serverError({
      status: 'error',
      message: 'Failed to create contact message.',
      error: error.message,
    });
  }
}

export async function post_getContactMessages(request) {
  try {
    const body = await request.body.json();
    const limit = Math.min(Math.max(Number(body.limit) || 100, 1), 500);

    const result = await wixData
      .query(COLLECTION_NAME)
      .descending('createdAt')
      .limit(limit)
      .find();

    return ok({
      status: 'success',
      count: result.items.length,
      items: result.items,
    });
  } catch (error) {
    return serverError({
      status: 'error',
      message: 'Failed to load contact messages.',
      error: error.message,
    });
  }
}

export async function post_markContactAsRead(request) {
  try {
    const body = await request.body.json();
    const contactId = normalizeString(body.contactId);

    if (!contactId) {
      return badRequest({
        status: 'error',
        message: 'contactId is required.',
      });
    }

    const existing = await wixData.get(COLLECTION_NAME, contactId);

    if (!existing) {
      return badRequest({
        status: 'error',
        message: 'Contact message not found.',
      });
    }

    const updated = await wixData.update(COLLECTION_NAME, {
      ...existing,
      status: 'read',
      updatedAt: new Date(),
    });

    return ok({
      status: 'success',
      message: 'Contact message marked as read.',
      item: updated,
    });
  } catch (error) {
    return serverError({
      status: 'error',
      message: 'Failed to mark contact message as read.',
      error: error.message,
    });
  }
}
