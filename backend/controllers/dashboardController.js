
const JobApplication = require("../models/JobApplication");

const getDashboardStats = async (req, res) => {
    try {
        const results = await JobApplication.aggregate([
            {
                $match: {
                    user: req.user._id
                }
            },
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ]);

        const stats = {
            total: 0,
            Applied: 0,
            Assessment: 0,
            Interview: 0,
            Selected: 0,
            Rejected: 0,
            Withdrawn: 0
        };

        results.forEach((item) => {
            stats[item._id] = item.count;
            stats.total += item.count;
        });

        return res.status(200).json({ stats });

    } catch (error) {
        console.error("Dashboard error:", error.name);

        return res.status(500).json({
            message: "Failed to retrieve dashboard statistics"
        });
    }
};

module.exports = { getDashboardStats };
