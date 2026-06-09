import React, { useEffect, useState, useMemo } from 'react';
import { 
  Box, 
  Typography, 
  Card, 
  CardContent, 
  Chip,
  Alert
} from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { fetchGVRepData } from '../api';
import SearchFilterBar from '../components/SearchFilterBar';

const columns: GridColDef[] = [
  { field: 'id', headerName: 'ID', width: 120 },
  { field: 'variant_id', headerName: 'Variant ID', width: 150 },
  { field: 'chromosome', headerName: 'Chromosome', width: 120 },
  { field: 'position', headerName: 'Position', width: 120 },
  { field: 'ref_allele', headerName: 'Ref', width: 100 },
  { field: 'alt_allele', headerName: 'Alt', width: 100 },
  { 
    field: 'clinical_significance', 
    headerName: 'Clinical Significance', 
    width: 180,
    renderCell: (params) => (
      <Chip 
        label={params.value} 
        color={
          params.value === 'Pathogenic' ? 'error' : 
          params.value === 'Likely Pathogenic' ? 'warning' : 
          params.value === 'Benign' ? 'success' : 
          'default'
        }
        size="small"
      />
    )
  },
  { field: 'gene', headerName: 'Gene', width: 120 },
  { field: 'phenotype', headerName: 'Phenotype', width: 200 },
  { field: 'cell_type', headerName: 'Cell Type', width: 150 },
  { 
    field: 'verification_status', 
    headerName: 'Verification', 
    width: 130,
    renderCell: (params) => (
      <Chip 
        label={params.value} 
        color={params.value === 'Verified' ? 'success' : 'default'}
        size="small"
      />
    )
  }
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function GVRepTab() {
  const [gvrepData, setGvrepData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<Record<string, any>>({});

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchGVRepData();
        setGvrepData(data);
      } catch (err) {
        setError('Failed to load GVRep data');
        console.error('Error loading GVRep data:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredVariants = useMemo(() => {
    let filtered = gvrepData;

    // Apply search query
    if (searchQuery) {
      filtered = filtered.filter(item =>
        Object.values(item).some(value =>
          String(value).toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Apply filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== '') {
        filtered = filtered.filter(item => {
          const itemValue = item[key];
          if (typeof itemValue === 'string') {
            return itemValue.toLowerCase().includes(String(value).toLowerCase());
          }
          return itemValue === value;
        });
      }
    });

    return filtered;
  }, [gvrepData, searchQuery, filters]);

  const chartData = useMemo(() => {
    const significanceCounts = filteredVariants.reduce((acc, item) => {
      const significance = item.clinical_significance || 'Unknown';
      acc[significance] = (acc[significance] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(significanceCounts).map(([key, value]) => ({
      significance: key,
      count: value
    }));
  }, [filteredVariants]);

  const cellTypeData = useMemo(() => {
    const cellTypeCounts = filteredVariants.reduce((acc, item) => {
      const cellType = item.cell_type || 'Unknown';
      acc[cellType] = (acc[cellType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(cellTypeCounts).map(([key, value]) => ({
      cellType: key,
      count: value
    }));
  }, [filteredVariants]);

  const totalVariants = filteredVariants.length;
  const verifiedCount = filteredVariants.filter(item => item.verification_status === 'Verified').length;
  const pathogenicCount = filteredVariants.filter(item => 
    item.clinical_significance === 'Pathogenic' || item.clinical_significance === 'Likely Pathogenic'
  ).length;

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        GVRep (Gene Variant Repository) Data
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Comprehensive gene variant repository with clinical significance and verification data
      </Typography>

      {/* Search and Filter */}
      <SearchFilterBar
        onSearch={setSearchQuery}
        onFilter={setFilters}
        onExport={() => {
          // TODO: Implement export functionality
          console.log('Export functionality not implemented yet');
        }}
        searchPlaceholder="Search GVRep data..."
        filterOptions={{
          clinical_significance: [
            { label: 'Pathogenic', value: 'Pathogenic' },
            { label: 'Likely Pathogenic', value: 'Likely Pathogenic' },
            { label: 'Benign', value: 'Benign' },
            { label: 'Likely Benign', value: 'Likely Benign' },
            { label: 'Uncertain Significance', value: 'Uncertain Significance' }
          ],
          verification_status: [
            { label: 'Verified', value: 'Verified' },
            { label: 'Unverified', value: 'Unverified' }
          ],
          cell_type: Array.from(new Set(gvrepData.map(item => item.cell_type).filter(Boolean))).map(cellType => ({
            label: cellType,
            value: cellType
          }))
        }}
      />

      {/* Summary Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr 1fr' }, gap: 2, mb: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h6">Total Variants</Typography>
            <Typography variant="h4">{totalVariants}</Typography>
            {(searchQuery || Object.keys(filters).length > 0) && (
              <Typography variant="body2" color="text.secondary">
                (Filtered from {gvrepData.length} total)
              </Typography>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent>
            <Typography variant="h6">Verified Variants</Typography>
            <Typography variant="h4">{verifiedCount}</Typography>
            <Typography variant="body2" color="text.secondary">
              {totalVariants > 0 ? ((verifiedCount / totalVariants) * 100).toFixed(1) : 0}% verified
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6">Pathogenic Variants</Typography>
            <Typography variant="h4">{pathogenicCount}</Typography>
            <Typography variant="body2" color="text.secondary">
              {totalVariants > 0 ? ((pathogenicCount / totalVariants) * 100).toFixed(1) : 0}% pathogenic
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Charts */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Clinical Significance Distribution</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <XAxis dataKey="significance" />
                <YAxis allowDecimals={false} />
                <Bar dataKey="count" fill="#1976d2" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>Cell Type Distribution</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={cellTypeData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ cellType, count }) => `${cellType}: ${count}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                >
                  {cellTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Box>

      {/* Data Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>GVRep Data</Typography>
          <DataGrid
            rows={filteredVariants}
            columns={columns}
            autoHeight
            loading={loading}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 25 },
              },
            }}
            pageSizeOptions={[25, 50, 100]}
            disableRowSelectionOnClick
            sx={{ mt: 2 }}
          />
        </CardContent>
      </Card>
    </Box>
  );
}