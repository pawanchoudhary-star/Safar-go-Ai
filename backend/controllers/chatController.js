const Message = require('../models/Message');
const Match = require('../models/Match');
const Trip = require('../models/Trip');
const Notification = require('../models/Notification');

// @desc    Get all chat messages for a match
// @route   GET /api/messages/:matchId
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { matchId } = req.params;

    const match = await Match.findById(matchId).populate('trip1Id trip2Id');
    if (!match) {
      return res.status(404).json({ message: 'Match record not found' });
    }

    const userIdStr = String(req.user._id);
    const trip1Owner = String(match.trip1Id?.userId || '');
    const trip2Owner = String(match.trip2Id?.userId || '');

    if (userIdStr !== trip1Owner && userIdStr !== trip2Owner) {
      return res.status(403).json({ message: 'Unauthorized: you do not participate in this match' });
    }

    const messages = await Message.find({ matchId })
      .populate('senderId', 'name email')
      .sort({ createdAt: 1 });

    res.status(200).json({
      success: true,
      count: messages.length,
      messages,
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: 'Server error fetching messages: ' + error.message });
  }
};

// @desc    Send a chat message for a match
// @route   POST /api/messages/:matchId
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { matchId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Message text cannot be empty' });
    }

    const match = await Match.findById(matchId).populate('trip1Id trip2Id');
    if (!match) {
      return res.status(404).json({ message: 'Match record not found' });
    }

    // Determine recipient user ID
    const senderId = req.user._id;
    const trip1Owner = String(match.trip1Id.userId);
    const trip2Owner = String(match.trip2Id.userId);

    let recipientId = null;
    if (String(senderId) === trip1Owner) {
      recipientId = trip2Owner;
    } else if (String(senderId) === trip2Owner) {
      recipientId = trip1Owner;
    } else {
      return res.status(403).json({ message: 'Unauthorized participant' });
    }

    // Save message
    const message = await Message.create({
      matchId,
      senderId,
      text: text.trim(),
    });

    const populatedMsg = await Message.findById(message._id).populate('senderId', 'name email');

    // Auto update match status to 'contacted' if it was 'pending'
    if (match.status === 'pending') {
      match.status = 'contacted';
      await match.save();
    }

    // Create notification for recipient
    if (recipientId) {
      await Notification.create({
        userId: recipientId,
        type: 'new_message',
        message: `${req.user.name}: ${text.trim().slice(0, 45)}${text.trim().length > 45 ? '...' : ''}`,
        relatedId: match._id,
      });
    }

    res.status(201).json({
      success: true,
      message: populatedMsg,
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ message: 'Server error sending message: ' + error.message });
  }
};

module.exports = {
  getMessages,
  sendMessage,
};
