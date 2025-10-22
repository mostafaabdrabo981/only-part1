// Placeholder info controller: returns empty arrays for frontend until real implementations exist
exports.getOrders = async (req, res) => {
  try {
    return res.json({ success: true, data: [] });
  } catch (error) {
    console.error('Get orders placeholder error:', error);
    return res.status(500).json({ success: false, message: 'Error', error: error.message });
  }
};

exports.getPayments = async (req, res) => {
  try {
    return res.json({ success: true, data: [] });
  } catch (error) {
    console.error('Get payments placeholder error:', error);
    return res.status(500).json({ success: false, message: 'Error', error: error.message });
  }
};

exports.getAddresses = async (req, res) => {
  try {
    return res.json({ success: true, data: [] });
  } catch (error) {
    console.error('Get addresses placeholder error:', error);
    return res.status(500).json({ success: false, message: 'Error', error: error.message });
  }
};

exports.getSupportTickets = async (req, res) => {
  try {
    return res.json({ success: true, data: [] });
  } catch (error) {
    console.error('Get support tickets placeholder error:', error);
    return res.status(500).json({ success: false, message: 'Error', error: error.message });
  }
};


