export const defaultController = (req, res) => {
    try {
        res.status(200).json({
            success: true,
            message: `Welcome to Mumbai Get Together App.`
        })
    } catch (error) {
        res.status(error.code || 500).json({
            success: false,
            message: error.message || `Internal server error.`
        })
    }
}