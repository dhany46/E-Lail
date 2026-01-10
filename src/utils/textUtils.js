/**
 * Formats a string to Title Case following Indonesian EYD principles.
 * Capitalizes the first letter of each word and makes the rest lowercase.
 * Handles cases with multiple spaces and leading/trailing whitespace.
 * 
 * @param {string} text - The text to format
 * @returns {string} - The formatted text
 */
export const formatToTitleCase = (text) => {
    if (!text) return '';

    return text
        .toLowerCase()
        .split(' ')
        .filter(word => word.length > 0)
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');
};
