const mongoose = require('mongoose');
const Intervention = require('../models/Intervention.js');

const get_secteur_statistics = async (request, response) => {
    try {
        const { startDate, endDate } = request.query;
        const match_stage = {
            client: new mongoose.Types.ObjectId(request.user.id)
        };

        if (startDate || endDate) {
            match_stage.createdAt = {};

            if (startDate) {
                const start = new Date(startDate);
                if (Number.isNaN(start.getTime())) {
                    return response.status(400).json({
                        success: false,
                        message: 'Invalid startDate'
                    });
                }
                match_stage.createdAt.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);
                if (Number.isNaN(end.getTime())) {
                    return response.status(400).json({
                        success: false,
                        message: 'Invalid endDate'
                    });
                }
                if (typeof endDate === 'string' && endDate.length === 10) {
                    end.setUTCHours(23, 59, 59, 999);
                }
                match_stage.createdAt.$lte = end;
            }
        }

        const statistiques = await Intervention.aggregate([
            { $match: match_stage },
            {
                $group: {
                    _id: '$secteur',
                    totalInterventions: { $sum: 1 },
                    completedInterventions: {
                        $sum: {
                            $cond: [{ $eq: ['$status', 'terminee'] }, 1, 0]
                        }
                    },
                    avgResolutionRaw: {
                        $avg: {
                            $cond: [
                                {
                                    $and: [
                                        { $eq: ['$status', 'terminee'] },
                                        { $ne: ['$closedAt', null] }
                                    ]
                                },
                                {
                                    $divide: [
                                        { $subtract: ['$closedAt', '$createdAt'] },
                                        60000
                                    ]
                                },
                                null
                            ]
                        }
                    }
                }
            },
            {
                $lookup: {
                    from: 'secteurs',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'secteur'
                }
            },
            {
                $unwind: {
                    path: '$secteur',
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    _id: 0,
                    secteurId: '$_id',
                    code: '$secteur.code',
                    label: '$secteur.label',
                    isActive: '$secteur.isActive',
                    totalInterventions: 1,
                    completedInterventions: 1,
                    averageResolutionMinutes: {
                        $cond: [
                            { $ne: ['$avgResolutionRaw', null] },
                            { $round: ['$avgResolutionRaw', 2] },
                            null
                        ]
                    }
                }
            },
            { $sort: { label: 1 } }
        ]);

        return response.status(200).json({
            success: true,
            statistiques
        });
    } catch (error) {
        console.error('Get Secteur Statistics Error:', error);
        return response.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

module.exports = { get_secteur_statistics };
