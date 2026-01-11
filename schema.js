const Joi = require('joi');

const listingSchema = Joi.object({
    title: Joi.string().required(),
    description: Joi.string().required(),
    image: Joi.string().allow("", null), // Allow empty string or null for image
    price: Joi.number().required(),
    country: Joi.string().required(),
    location: Joi.string().required(), // fixed spelling
});

const reviewSchema = Joi.object({
    comment:Joi.string().required(),
    rating:Joi.number().required().min(1).max(5)
}).required()

module.exports = {listingSchema,reviewSchema};