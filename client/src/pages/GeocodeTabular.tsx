// client/src/pages/GeocodeTabular.tsx
import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  Search, 
  Download, 
  Upload, 
  Eye, 
  Edit, 
  Trash2,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
// import { useAuth } from '../context/AuthContext';

// Mock data structure
interface GeocodeRecord {
  id: string;
  address: string;
  latitude: number;
  longitude: number;
  confidence: 'High' | 'Medium' | 'Low';
  status: 'Success' | 'Pending' | 'Failed';
  timestamp: string;
  locationType: 'ROOFTOP' | 'RANGE_INTERPOLATED' | 'GEOMETRIC_CENTER' | 'APPROXIMATE';
}

// Mock data generation
const MOCK_DATA: GeocodeRecord[] = [
  {
    id: '1',
    address: '1600 Amphitheatre Parkway, Mountain View, CA',
    latitude: 37.4224764,
    longitude: -122.0842499,
    confidence: 'High',
    status: 'Success',
    timestamp: '2024-01-15T10:30:00Z',
    locationType: 'ROOFTOP'
  },
  {
    id: '2',
    address: '1 Infinite Loop, Cupertino, CA',
    latitude: 37.33182,
    longitude: -122.03118,
    confidence: 'High',
    status: 'Success',
    timestamp: '2024-01-15T11:15:00Z',
    locationType: 'ROOFTOP'
  },
  {
    id: '3',
    address: '500 W 2nd St, Austin, TX',
    latitude: 30.2669,
    longitude: -97.7431,
    confidence: 'Medium',
    status: 'Success',
    timestamp: '2024-01-15T09:45:00Z',
    locationType: 'RANGE_INTERPOLATED'
  },
  {
    id: '4',
    address: 'Unknown Street, Springfield, IL',
    latitude: 39.7817,
    longitude: -89.6501,
    confidence: 'Low',
    status: 'Failed',
    timestamp: '2024-01-14T16:20:00Z',
    locationType: 'APPROXIMATE'
  },
  {
    id: '5',
    address: '221B Baker Street, London, UK',
    latitude: 51.5238,
    longitude: -0.1585,
    confidence: 'High',
    status: 'Success',
    timestamp: '2024-01-14T14:00:00Z',
    locationType: 'ROOFTOP'
  },
  {
    id: '6',
    address: '350 5th Ave, New York, NY',
    latitude: 40.748817,
    longitude: -73.985428,
    confidence: 'High',
    status: 'Success',
    timestamp: '2024-01-13T12:30:00Z',
    locationType: 'ROOFTOP'
  },
  {
    id: '7',
    address: 'Main Street, Smalltown, KS',
    latitude: 38.6667,
    longitude: -96.6667,
    confidence: 'Low',
    status: 'Pending',
    timestamp: '2024-01-15T13:00:00Z',
    locationType: 'APPROXIMATE'
  }
];

const GeocodeTabular: React.FC = () => {

  const [data, setData] = useState<GeocodeRecord[]>(MOCK_DATA);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [sortConfig] = useState<{ key: keyof GeocodeRecord; direction: 'asc' | 'desc' } | null>(null);
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | 'Success' | 'Pending' | 'Failed'>('All');

  // Filter and search logic
  const filteredData = useMemo(() => {
    let filtered = data;
    
    // Apply status filter
    if (statusFilter !== 'All') {
      filtered = filtered.filter(item => item.status === statusFilter);
    }
    
    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(item =>
        item.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.includes(searchTerm)
      );
    }
    
    // Apply sorting
    if (sortConfig !== null) {
      filtered.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    
    return filtered;
  }, [data, searchTerm, sortConfig, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handlers
  const handleDeleteRow = (id: string) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      setData(prev => prev.filter(item => item.id !== id));
      setSelectedRows(prev => prev.filter(rowId => rowId !== id));
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Delete ${selectedRows.length} records?`)) {
      setData(prev => prev.filter(item => !selectedRows.includes(item.id)));
      setSelectedRows([]);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Success': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'Pending': return <RefreshCw className="w-4 h-4 text-yellow-500 animate-spin" />;
      case 'Failed': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'High': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'Low': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      <Helmet>
        <title>Geocode Tabular</title>
        <meta name="description" content="Manage and view geocoded data in an interactive tabular format" />
      </Helmet>
      
      <Header />
      
      <main className="flex-grow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Geocode Tabular
                </h2>
              </div>
              
              <div className="flex gap-3">
                <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 flex items-center gap-2 shadow-sm">
                  <Upload className="w-4 h-4" />
                  Import
                </button>
                <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-2 shadow-md hover:shadow-lg">
                  <Download className="w-4 h-4" />
                  Export
                </button>
              </div>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search by address or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                  />
                </div>
                
                <div className="flex gap-3">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as any)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="All">All Status</option>
                    <option value="Success">Success</option>
                    <option value="Pending">Pending</option>
                    <option value="Failed">Failed</option>
                  </select>
                  
                  {selectedRows.length > 0 && (
                    <button
                      onClick={handleBulkDelete}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all duration-200 flex items-center gap-2"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete ({selectedRows.length})
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    {['ID', 'Address','Confidence', 'Status', 'Date', 'Actions'].map((header) => (
                      <th key={header} className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {paginatedData.map((record) => (
                    <tr key={record.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">{record.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        <span className="font-mono">{record.latitude.toFixed(6)}, {record.longitude.toFixed(6)}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getConfidenceColor(record.confidence)}`}>
                          {record.confidence}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          {getStatusIcon(record.status)}
                          <span className="text-sm text-gray-600 dark:text-gray-400">{record.status}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400">
                        {formatDate(record.timestamp)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
                            <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          </button>
                          <button className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors">
                            <Edit className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          </button>
                          <button onClick={() => handleDeleteRow(record.id)} className="p-1 hover:bg-red-100 dark:hover:bg-red-900 rounded transition-colors">
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} results
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-3 py-1 text-gray-700 dark:text-gray-300">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />
    </>
  );
};

export default GeocodeTabular;