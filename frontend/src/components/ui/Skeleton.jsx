import { Skeleton as MuiSkeleton, Box, Card, CardContent } from '@mui/material';

/**
 * Loading Skeleton Components
 * Provides skeleton loaders for better UX during data loading
 */

export const TableSkeleton = ({ rows = 5, columns = 6 }) => {
    return (
        <Box>
            {[...Array(rows)].map((_, rowIndex) => (
                <Box
                    key={rowIndex}
                    display="flex"
                    gap={2}
                    py={2}
                    borderBottom="1px solid"
                    borderColor="divider"
                >
                    {[...Array(columns)].map((_, colIndex) => (
                        <MuiSkeleton
                            key={colIndex}
                            variant="text"
                            width={`${100 / columns}%`}
                            height={24}
                        />
                    ))}
                </Box>
            ))}
        </Box>
    );
};

export const CardSkeleton = ({ count = 3 }) => {
    return (
        <Box display="flex" gap={2} flexWrap="wrap">
            {[...Array(count)].map((_, index) => (
                <Card key={index} sx={{ flex: '1 1 300px', minWidth: 250 }}>
                    <CardContent>
                        <MuiSkeleton variant="text" width="60%" height={32} />
                        <MuiSkeleton variant="text" width="40%" height={48} sx={{ mt: 1 }} />
                        <MuiSkeleton variant="text" width="80%" height={20} sx={{ mt: 2 }} />
                    </CardContent>
                </Card>
            ))}
        </Box>
    );
};

export const FormSkeleton = () => {
    return (
        <Box>
            {[...Array(6)].map((_, index) => (
                <Box key={index} mb={3}>
                    <MuiSkeleton variant="text" width="30%" height={20} sx={{ mb: 1 }} />
                    <MuiSkeleton variant="rectangular" width="100%" height={56} sx={{ borderRadius: 1 }} />
                </Box>
            ))}
            <Box display="flex" gap={2} justifyContent="flex-end" mt={4}>
                <MuiSkeleton variant="rectangular" width={100} height={36} sx={{ borderRadius: 1 }} />
                <MuiSkeleton variant="rectangular" width={100} height={36} sx={{ borderRadius: 1 }} />
            </Box>
        </Box>
    );
};

export const ListSkeleton = ({ items = 5 }) => {
    return (
        <Box>
            {[...Array(items)].map((_, index) => (
                <Box
                    key={index}
                    display="flex"
                    alignItems="center"
                    gap={2}
                    py={2}
                    borderBottom="1px solid"
                    borderColor="divider"
                >
                    <MuiSkeleton variant="circular" width={40} height={40} />
                    <Box flex={1}>
                        <MuiSkeleton variant="text" width="60%" height={24} />
                        <MuiSkeleton variant="text" width="40%" height={20} />
                    </Box>
                    <MuiSkeleton variant="rectangular" width={80} height={32} sx={{ borderRadius: 1 }} />
                </Box>
            ))}
        </Box>
    );
};

export const DashboardSkeleton = () => {
    return (
        <Box>
            {/* Stats Cards */}
            <CardSkeleton count={4} />

            {/* Charts */}
            <Box mt={4} display="grid" gridTemplateColumns="repeat(auto-fit, minmax(400px, 1fr))" gap={3}>
                <Card>
                    <CardContent>
                        <MuiSkeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
                        <MuiSkeleton variant="rectangular" width="100%" height={300} sx={{ borderRadius: 1 }} />
                    </CardContent>
                </Card>
                <Card>
                    <CardContent>
                        <MuiSkeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
                        <MuiSkeleton variant="rectangular" width="100%" height={300} sx={{ borderRadius: 1 }} />
                    </CardContent>
                </Card>
            </Box>

            {/* Table */}
            <Card sx={{ mt: 4 }}>
                <CardContent>
                    <MuiSkeleton variant="text" width="30%" height={32} sx={{ mb: 2 }} />
                    <TableSkeleton rows={5} columns={5} />
                </CardContent>
            </Card>
        </Box>
    );
};

export default MuiSkeleton;
