import Subscription from '../models/Subscription.js';

export const createSubscription = async (req, res) => {
  try {
    const { name, email, phone, company, message } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    const subscription = await Subscription.create({
      name,
      email,
      phone,
      company,
      message,
      status: 'pending'
    });

    res.status(201).json({
      message: 'Subscription request submitted successfully',
      subscription: {
        id: subscription._id,
        name: subscription.name,
        email: subscription.email,
        phone: subscription.phone,
        company: subscription.company,
        status: subscription.status,
        createdAt: subscription.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllSubscriptions = async (req, res) => {
  try {
    const subscriptions = await Subscription.find().sort({ createdAt: -1 });
    res.json({
      subscriptions: subscriptions.map(sub => ({
        id: sub._id,
        name: sub.name,
        email: sub.email,
        phone: sub.phone,
        company: sub.company,
        message: sub.message,
        status: sub.status,
        notes: sub.notes,
        createdAt: sub.createdAt,
        updatedAt: sub.updatedAt
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const subscription = await Subscription.findById(id);
    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    if (status !== undefined) subscription.status = status;
    if (notes !== undefined) subscription.notes = notes;

    await subscription.save();

    res.json({
      message: 'Subscription updated successfully',
      subscription: {
        id: subscription._id,
        name: subscription.name,
        email: subscription.email,
        phone: subscription.phone,
        company: subscription.company,
        message: subscription.message,
        status: subscription.status,
        notes: subscription.notes,
        createdAt: subscription.createdAt,
        updatedAt: subscription.updatedAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteSubscription = async (req, res) => {
  try {
    const { id } = req.params;
    const subscription = await Subscription.findByIdAndDelete(id);

    if (!subscription) {
      return res.status(404).json({ message: 'Subscription not found' });
    }

    res.json({ message: 'Subscription deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

