export const getImageUrl = (imagePath: string | null | undefined, baseUrl?: string): string => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) return imagePath;
    return `${baseUrl || import.meta.env.VITE_API_URL || 'http://localhost:5000'}${imagePath}`;
};
