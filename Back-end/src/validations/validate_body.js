const validate_body = (schema) => (request, response, next) => {
    const { error, value } = schema.validate(request.body, { abortEarly: false });

    if (error) {
        return response.status(400).json({
            success: false,
            message: error.details[0].message,
            errors: error.details.map((detail) => detail.message)
        });
    }

    request.body = value;
    return next();
};

module.exports = validate_body;
