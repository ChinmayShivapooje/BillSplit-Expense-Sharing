// Format currency to Indian Rupees
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '₹0.00';
  return `₹${parseFloat(amount).toFixed(2)}`;
};

// Format date to readable format
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Get initials from name
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

// Calculate split amount
export const calculateSplitAmount = (totalAmount, numberOfPeople) => {
  if (!totalAmount || !numberOfPeople || numberOfPeople === 0) return 0;
  return (parseFloat(totalAmount) / numberOfPeople).toFixed(2);
};