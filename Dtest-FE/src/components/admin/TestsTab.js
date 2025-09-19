// React imports for component functionality
import React, { useState, useEffect } from 'react';
// API service for backend communication
import apiService from '../../services/apiService';

/**
 * TestsTab component for admin test management
 * Handles test creation, assignment, assessment, and management
 * @param {Object} user - Current admin user object
 */
const TestsTab = ({ user = {} }) => {
    // Test creation form state
    const [testLevel, setTestLevel] = useState('A1');
    const [testType, setTestType] = useState('email');
    const [selectedPrompt, setSelectedPrompt] = useState('');
    const [customTitle, setCustomTitle] = useState('');
    const [customInstructions, setCustomInstructions] = useState('');
    const [useCustomPrompt, setUseCustomPrompt] = useState(false);

    // Data arrays and loading states
    const [prompts, setPrompts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [loadingPrompts, setLoadingPrompts] = useState(false);
    const [tests, setTests] = useState([]);
    const [availableUsers, setAvailableUsers] = useState([]);

    // Test management state
    const [selectedTest, setSelectedTest] = useState(null);
    const [assignedUser, setAssignedUser] = useState('');
    const [testStatus, setTestStatus] = useState('');

    // Assessment data for grading tests
    const [assessment, setAssessment] = useState({
        score: '',
        maxScore: '',
        grade: '',
        remarks: '',
        recommendations: ''
    });

    // Modal visibility states
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showResultModal, setShowResultModal] = useState(false);
    const [showCreateTestModal, setShowCreateTestModal] = useState(false);
    const [showAssessmentModal, setShowAssessmentModal] = useState(false);

    // Notification and result states
    const [resultMessage, setResultMessage] = useState('');
    const [resultType, setResultType] = useState('');
    const [loadingTests, setLoadingTests] = useState(false);
    const [pendingUpdate, setPendingUpdate] = useState(null);

    // Assessment form data
    const [assessmentData, setAssessmentData] = useState({
        score: '',
        maxScore: '',
        grade: '',
        remarks: '',
        recommendations: ''
    });

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterLevel, setFilterLevel] = useState('all');
    const [sortBy, setSortBy] = useState('date');

    // Load initial data when component mounts
    useEffect(() => {
        loadTests();
        loadUsers();
    }, []);

    // Load prompts when test level or type changes
    useEffect(() => {
        if (testLevel && testType) {
            loadPrompts();
        }
    }, [testLevel, testType]);

    // Function to load all tests from the backend
    const loadTests = async () => {
        try {
            setLoadingTests(true);
            const response = await apiService.getTests();
            console.log(response)
            setTests(response);
        } catch (error) {
            console.error('Error loading tests:', error);
            showResult('Failed to load tests', 'error');
        } finally {
            setLoadingTests(false);
        }
    };

    // Function to load available users for test assignment
    const loadUsers = async () => {
        try {
            const response = await apiService.getUsers();
            // Filter out admin users and add display names
            const usersWithFullName = response
                .filter(user => user.userType !== 'admin') // Filter out admin users
                .map(user => ({
                    ...user,
                    displayName: `${user.firstName} ${user.lastName}`
                }));
            setAvailableUsers(usersWithFullName);
        } catch (error) {
            console.error('Error loading users:', error);
            showResult('Failed to load users', 'error');
        }
    };

    // Function to load prompts based on selected level and type
    const loadPrompts = async () => {
        try {
            setLoadingPrompts(true);
            const response = await apiService.getPrompts({
                level: testLevel,
                type: testType
            });
            setPrompts(response || []);
        } catch (error) {
            console.error('Error loading prompts:', error);
            showResult('Failed to load prompts', 'error');
        } finally {
            setLoadingPrompts(false);
        }
    };

    // Function to display result messages to the user
    const showResult = (message, type) => {
        setResultMessage(message);
        setResultType(type);
        setShowResultModal(true);

        // Auto-hide success messages after 3 seconds
        if (type === 'success') {
            setTimeout(() => {
                setShowResultModal(false);
            }, 3000);
        }
    };

    // Function to handle test creation form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            let testData;

            // Handle custom prompt creation
            if (useCustomPrompt) {
                // Validate custom prompt fields
                if (!customTitle.trim() || !customInstructions.trim()) {
                    throw new Error('Please fill in both title and instructions for the custom prompt');
                }

                // Create new prompt first
                const promptData = {
                    type: testType,
                    title: customTitle,
                    instructions: customInstructions,
                    level: testLevel,
                    createdBy: {
                        id: user._id,
                        name: user.name
                    }
                };

                await apiService.createPrompt(promptData);

                // Create test with flat structure using custom data
                testData = {
                    level: testLevel,
                    type: testType,
                    title: customTitle,
                    instructions: customInstructions
                };
            } else {
                // Handle existing prompt selection
                if (!selectedPrompt) {
                    throw new Error('Please select a prompt or choose to create a custom one');
                }

                const prompt = prompts.find(p => p._id === selectedPrompt);
                if (!prompt) {
                    throw new Error('Selected prompt not found');
                }

                // Create test with flat structure using selected prompt
                testData = {
                    level: testLevel,
                    type: prompt.type,
                    title: prompt.title,
                    instructions: prompt.instructions
                };
            }

            // Submit test to backend
            const response = await apiService.submitTest(testData);
            showResult(`Test created successfully! Test ID: ${response.testId}`, 'success');

            // Reset form and close modal
            setSelectedPrompt('');
            setCustomTitle('');
            setCustomInstructions('');
            setUseCustomPrompt(false);
            setTestLevel('A1');
            setTestType('email');
            setShowCreateTestModal(false);
            loadTests();
            loadPrompts();

        } catch (error) {
            console.error('Error creating test:', error);
            showResult(error.message || 'Failed to create test. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateTest = (test) => {
        setSelectedTest(test);
        setAssignedUser(test.assignedTo?.id || '');
        setTestStatus(test.status || '');
        setAssessment(test.assessment || {
            score: '',
            maxScore: '',
            grade: '',
            remarks: '',
            recommendations: ''
        });
        setShowUpdateModal(true);
    };

    const handleAssessTest = (test) => {
        setSelectedTest(test);
        setAssessmentData({
            score: test.assessment?.score || '',
            maxScore: test.assessment?.maxScore || '',
            grade: test.assessment?.grade || '',
            remarks: test.assessment?.remarks || '',
            recommendations: test.assessment?.recommendations || ''
        });
        setShowAssessmentModal(true);
    };

    const handleViewAssessedTest = (test) => {
        setSelectedTest(test);
        setAssessmentData({
            score: test.assessment?.score || '',
            maxScore: test.assessment?.maxScore || '',
            grade: test.assessment?.grade || '',
            remarks: test.assessment?.remarks || '',
            recommendations: test.assessment?.recommendations || ''
        });
        setShowAssessmentModal(true);
    };

    const getGradeColor = (grade) => {
        switch (grade?.toUpperCase()) {
            case 'A':
                return 'bg-green-100 border-green-300 text-green-800';
            case 'B':
                return 'bg-blue-100 border-blue-300 text-blue-800';
            case 'C':
                return 'bg-yellow-100 border-yellow-300 text-yellow-800';
            case 'D':
                return 'bg-red-100 border-red-300 text-red-800';
            default:
                return 'bg-gray-100 border-gray-300 text-gray-800';
        }
    };

    const handleSaveAssessment = async () => {
        try {
            setLoading(true);
            await apiService.updateTest({
                _id: selectedTest._id,
                status: 'Assessed',
                assessment: assessmentData
            });
            setShowAssessmentModal(false);
            setSelectedTest(null);
            setAssessmentData({
                score: '',
                maxScore: '',
                grade: '',
                remarks: '',
                recommendations: ''
            });
            loadTests();
            showResult('Assessment saved successfully!', 'success');
        } catch (error) {
            console.error('Error saving assessment:', error);
            showResult('Failed to save assessment. Please try again.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const prepareUpdate = () => {
        if (!selectedTest) return;

        // Validate that a user is selected when trying to assign a test
        if (!assignedUser) {
            setResultMessage('Please select a user to assign the test to.');
            setResultType('error');
            setShowResultModal(true);
            return;
        }

        const updateData = {
            _id: selectedTest._id
        };

        if (testStatus) updateData.status = testStatus;
        if (assignedUser) {
            const user = availableUsers.find(u => u._id === assignedUser);
            if (user) {
                updateData.assignedTo = {
                    id: user._id,
                    name: user.displayName
                };
            }
        }

        setPendingUpdate(updateData);
        setShowUpdateModal(false);
        setShowConfirmModal(true);
    };

    const confirmUpdate = async () => {
        if (!pendingUpdate) return;

        try {
            setLoading(true);
            await apiService.updateTest(pendingUpdate);
            showResult('Test updated successfully!', 'success');
            setShowConfirmModal(false);
            setPendingUpdate(null);
            loadTests();
        } catch (error) {
            console.error('Error updating test:', error);
            showResult(error.message || 'Failed to update test', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTests = async (testIds) => {
        if (!window.confirm('Are you sure you want to delete the selected tests?')) {
            return;
        }

        try {
            setLoading(true);
            await apiService.deleteTests(testIds);
            showResult('Tests deleted successfully!', 'success');
            loadTests();
        } catch (error) {
            console.error('Error deleting tests:', error);
            showResult(error.message || 'Failed to delete tests', 'error');
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'Assessed':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'In Review':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'In Progress':
                return 'bg-blue-100 text-blue-800 border-blue-200';

            case 'Completed':
                return 'bg-indigo-100 text-indigo-800 border-indigo-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const getTestTypeIcon = (type) => {
        switch (type?.toLowerCase()) {
            case 'email':
                return <i className="fas fa-envelope text-blue-600"></i>;
            case 'letter':
                return <i className="fas fa-pen text-green-600"></i>;
            case 'essay':
                return <i className="fas fa-file-alt text-purple-600"></i>;
            case 'report':
                return <i className="fas fa-chart-bar text-orange-600"></i>;
            default:
                return <i className="fas fa-clipboard-list text-gray-600"></i>;
        }
    };

    const getLevelColor = (level) => {
        switch (level) {
            case 'A1':
                return 'bg-green-100 text-green-800 border-green-200';
            case 'A2':
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'B1':
                return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'B2':
                return 'bg-orange-100 text-orange-800 border-orange-200';
            case 'C1':
                return 'bg-red-100 text-red-800 border-red-200';
            case 'C2':
                return 'bg-purple-100 text-purple-800 border-purple-200';
            default:
                return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    };

    const filteredAndSortedTests = tests.filter(test => {
        const matchesSearch = test.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            test.assignedTo?.name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = filterStatus === 'all' || test.status === filterStatus;
        const matchesLevel = filterLevel === 'all' || test.level === filterLevel;
        return matchesSearch && matchesStatus && matchesLevel;
    }).sort((a, b) => {
        switch (sortBy) {
            case 'title':
                return (a.title || '').localeCompare(b.title || '');
            case 'status':
                return (a.status || '').localeCompare(b.status || '');
            case 'level':
                return (a.level || '').localeCompare(b.level || '');
            case 'date':
            default:
                return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        }
    });

    const getTestStats = () => {
        const total = tests.length;
        const assessed = tests.filter(t => t.status === 'Assessed').length;
        const inReview = tests.filter(t => t.status === 'In Review').length;
        const inProgress = tests.filter(t => t.status === 'In Progress').length;
        return { total, assessed, inReview, inProgress };
    };

    const stats = getTestStats();

    return (
        <div className="space-y-8">
            {/* Professional Header Section */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-2xl font-bold mb-2 flex items-center">
                            <i className="fas fa-book mr-3"></i>
                            Test Management Center
                        </h3>
                        <p className="text-indigo-100 text-sm">
                            Create, assign, and assess language proficiency tests with comprehensive tracking
                        </p>
                    </div>
                    <div className="hidden md:flex items-center space-x-6">
                        <div className="text-center">
                            <div className="text-2xl font-bold">{stats.total}</div>
                            <div className="text-xs text-indigo-100">Total Tests</div>
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold">{stats.assessed}</div>
                            <div className="text-xs text-indigo-100">Assessed</div>
                        </div>
                        <button
                            onClick={() => setShowCreateTestModal(true)}
                            className="bg-white text-indigo-600 px-6 py-3 rounded-lg hover:bg-indigo-50 transition-colors font-semibold shadow-lg flex items-center space-x-2"
                        >
                            <i className="fas fa-plus"></i>
                            <span>Create Test</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Total Tests</p>
                            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                        </div>
                        <div className="text-2xl">
                            <i className="fas fa-chart-bar text-blue-600"></i>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">Assessed</p>
                            <p className="text-2xl font-bold text-green-600">{stats.assessed}</p>
                        </div>
                        <div className="text-2xl">
                            <i className="fas fa-check-circle text-green-600"></i>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">In Review</p>
                            <p className="text-2xl font-bold text-yellow-600">{stats.inReview}</p>
                        </div>
                        <div className="text-2xl">
                            <i className="fas fa-hourglass-half text-yellow-600"></i>
                        </div>
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600">In Progress</p>
                            <p className="text-2xl font-bold text-blue-600">{stats.inProgress}</p>
                        </div>
                        <div className="text-2xl">
                            <i className="fas fa-sync-alt text-blue-600"></i>
                        </div>
                    </div>
                </div>

            </div>

            {/* Mobile Create Button */}
            <div className="md:hidden">
                <button
                    onClick={() => setShowCreateTestModal(true)}
                    className="w-full bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-semibold flex items-center justify-center space-x-2"
                >
                    <i className="fas fa-plus"></i>
                    <span>Create New Test</span>
                </button>
            </div>

            {/* Search and Filter Controls */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 lg:space-x-4 mb-6">
                    <div className="flex-1">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Search tests by title or assigned user..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            />
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <i className="fas fa-search text-gray-400"></i>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                        >
                            <option value="all">All Status</option>
                            <option value="Assessed">Assessed</option>
                            <option value="In Review">In Review</option>
                            <option value="In Progress">In Progress</option>

                            <option value="Completed">Completed</option>
                        </select>
                        <select
                            value={filterLevel}
                            onChange={(e) => setFilterLevel(e.target.value)}
                            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                        >
                            <option value="all">All Levels</option>
                            <option value="A1">A1</option>
                            <option value="A2">A2</option>
                            <option value="B1">B1</option>
                            <option value="B2">B2</option>
                            <option value="C1">C1</option>
                            <option value="C2">C2</option>
                        </select>
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                            className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                        >
                            <option value="date">Sort by Date</option>
                            <option value="title">Sort by Title</option>
                            <option value="status">Sort by Status</option>
                            <option value="level">Sort by Level</option>
                        </select>
                    </div>
                </div>

                {/* Results Summary */}
                <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-gray-600">
                            Showing {filteredAndSortedTests.length} of {tests.length} tests
                        </span>
                        {(searchTerm || filterStatus !== 'all' || filterLevel !== 'all') && (
                            <button
                                onClick={() => {
                                    setSearchTerm('');
                                    setFilterStatus('all');
                                    setFilterLevel('all');
                                    setSortBy('date');
                                }}
                                className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                </div>

                {/* Tests List */}
                <div className="">
                    <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center">
                        <i className="fas fa-clipboard-list mr-2"></i>
                        Test Management Dashboard
                    </h3>
                    {loadingTests ? (
                        <div className="text-center py-8">Loading tests...</div>
                    ) : filteredAndSortedTests.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="text-gray-400 text-6xl mb-4">
                                <i className="fas fa-file-alt"></i>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No tests found</h3>
                            <p className="text-gray-500 mb-6">
                                {searchTerm || filterStatus !== 'all' || filterLevel !== 'all'
                                    ? 'Try adjusting your search or filter criteria.'
                                    : 'Get started by creating your first test.'}
                            </p>
                            {!(searchTerm || filterStatus !== 'all' || filterLevel !== 'all') && (
                                <button
                                    onClick={() => setShowCreateTestModal(true)}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                                >
                                    <i className="fas fa-plus mr-2"></i>
                                    Create Test
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                            {filteredAndSortedTests.map((test, index) => (
                                <div
                                    key={test._id}
                                    className={`bg-white rounded-xl shadow-sm border transition-all duration-300 hover:shadow-lg group ${test.status === 'Assessed'
                                        ? 'cursor-pointer border-l-4 border-l-green-500 hover:border-l-green-600'
                                        : 'border-gray-200 hover:border-indigo-300'
                                        }`}
                                    onClick={test.status === 'Assessed' ? () => handleViewAssessedTest(test) : undefined}
                                >
                                    {/* Card Header */}
                                    <div className="p-6 pb-4">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-start space-x-3 flex-1">
                                                <div className="flex-shrink-0">
                                                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                                                        <span className="text-white text-lg">{getTestTypeIcon(test.type)}</span>
                                                    </div>
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-lg font-semibold text-gray-900 truncate group-hover:text-indigo-600 transition-colors">
                                                        {test.title || 'Untitled Test'}
                                                    </h4>
                                                    <p className="text-sm text-gray-500 mt-1">
                                                        ID: {test._id?.slice(-8) || 'N/A'} • Created {new Date(test.createdAt || Date.now()).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                            {test.status === 'Assessed' && test.assessment?.grade && (
                                                <div className={`px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm ${getGradeColor(test.assessment.grade)}`}>
                                                    <span className="flex items-center">
                                                        <i className="fas fa-trophy mr-1"></i>
                                                        Grade {test.assessment.grade.toUpperCase()}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Badges Row */}
                                        <div className="flex flex-wrap items-center gap-2 mb-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getLevelColor(test.level)}`}>
                                                <i className="fas fa-book mr-1"></i>
                                                {test.level}
                                            </span>
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-100 text-purple-800">
                                                <span className="mr-1">{getTestTypeIcon(test.type)}</span>
                                                {test.type}
                                            </span>
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(test.status)}`}>
                                                <span className="w-1.5 h-1.5 mr-2 rounded-full bg-current"></span>
                                                {test.status || 'Pending'}
                                            </span>
                                        </div>
                                        {/* Assessment Results */}
                                        {test.status === 'Assessed' && test.assessment && (
                                            <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 mb-4 border border-green-200">
                                                <div className="flex items-center justify-between mb-3">
                                                    <h5 className="text-sm font-semibold text-gray-800 flex items-center">
                                                        <i className="fas fa-chart-bar mr-2"></i>
                                                        Assessment Results
                                                    </h5>
                                                    <span className="text-xs text-green-600 font-medium bg-green-100 px-2 py-1 rounded-full">
                                                        Completed
                                                    </span>
                                                </div>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="bg-white rounded-lg p-3 text-center">
                                                        <div className="text-2xl font-bold text-indigo-600">
                                                            {test.assessment.score}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Score</div>
                                                        <div className="text-xs text-gray-400">out of {test.assessment.maxScore}</div>
                                                    </div>
                                                    <div className="bg-white rounded-lg p-3 text-center">
                                                        <div className={`text-2xl font-bold ${test.assessment.grade?.toUpperCase() === 'A' ? 'text-green-600' :
                                                            test.assessment.grade?.toUpperCase() === 'B' ? 'text-blue-600' :
                                                                test.assessment.grade?.toUpperCase() === 'C' ? 'text-yellow-600' :
                                                                    test.assessment.grade?.toUpperCase() === 'D' ? 'text-red-600' :
                                                                        'text-gray-600'
                                                            }`}>
                                                            {test.assessment.grade?.toUpperCase()}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Grade</div>
                                                        <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                                                            <div
                                                                className="bg-indigo-600 h-1.5 rounded-full"
                                                                style={{ width: `${(test.assessment.score / test.assessment.maxScore) * 100}%` }}
                                                            ></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Card Footer */}
                                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                                        <div className="flex items-center justify-between mb-4">
                                            {/* User Assignment */}
                                            <div className="flex items-center space-x-3">
                                                {test.assignedTo && test.assignedTo.name ? (
                                                    <div className="flex items-center space-x-2">
                                                        <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                                                            <span className="text-sm font-medium text-indigo-600">
                                                                {test.assignedTo.name.charAt(0).toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-900">{test.assignedTo.name}</p>
                                                            <p className="text-xs text-gray-500">Assigned User</p>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center space-x-2">
                                                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                                                            <i className="fas fa-user text-gray-400"></i>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-gray-500">Unassigned</p>
                                                            <p className="text-xs text-gray-400">No user assigned</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            {test.status === 'Assessed' && (
                                                <div className="text-right">
                                                    <p className="text-xs text-indigo-600 font-medium flex items-center">
                                                        <i className="fas fa-sparkles mr-1"></i>
                                                        Click to view details
                                                    </p>
                                                    <p className="text-xs text-gray-400">Full assessment report</p>
                                                </div>
                                            )}
                                        </div>
                                        {/* Action Buttons */}
                                        <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                                            <div className="flex space-x-2">
                                                {/* Show Assign button only for unassigned tests that are not assessed */}
                                                {!test.assignedTo && test.status !== 'Assessed' && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleUpdateTest(test);
                                                        }}
                                                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200"
                                                        title="Assign test to a user"
                                                    >
                                                        <i className="fas fa-user mr-1.5"></i>
                                                        Assign
                                                    </button>
                                                )}
                                                {/* Show Assessment button only for tests with status 'In Review' */}
                                                {test.status === 'In Review' && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleAssessTest(test);
                                                        }}
                                                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-green-700 bg-green-100 hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-all duration-200"
                                                        title="Assess this test"
                                                    >
                                                        <i className="fas fa-chart-bar mr-1.5"></i>
                                                        Assess
                                                    </button>
                                                )}
                                                {/* Edit/Update button for all non-assessed tests */}
                                                {test.status !== 'Assessed' && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleUpdateTest(test);
                                                        }}
                                                        className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200"
                                                        title="Edit test details"
                                                    >
                                                        <i className="fas fa-edit mr-1.5"></i>
                                                        Edit
                                                    </button>
                                                )}
                                            </div>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (window.confirm('Are you sure you want to delete this test? This action cannot be undone.')) {
                                                        handleDeleteTests([test._id]);
                                                    }
                                                }}
                                                className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-lg text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                                                title="Delete this test"
                                            >
                                                <i className="fas fa-trash mr-1.5"></i>
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Create Test Modal */}
                {showCreateTestModal && (
                    <div className="fixed inset-0 bg-gray-900 bg-opacity-60 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4">
                        <div className="relative mx-auto border w-full max-w-2xl shadow-2xl rounded-xl bg-white transform transition-all">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 rounded-t-xl">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white bg-opacity-20 p-2 rounded-lg">
                                            <i className="fas fa-plus-circle text-white text-xl"></i>
                                        </div>
                                        <h3 className="text-2xl font-bold text-white">Create New Test</h3>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowCreateTestModal(false);
                                            setSelectedPrompt('');
                                            setCustomTitle('');
                                            setCustomInstructions('');
                                            setUseCustomPrompt(false);
                                            setTestLevel('A1');
                                            setTestType('email');
                                        }}
                                        className="text-white hover:text-gray-200 transition-colors"
                                    >
                                        <i className="fas fa-times text-xl"></i>
                                    </button>
                                </div>
                                <p className="text-blue-100 mt-2">Configure your test settings and prompts</p>
                            </div>

                            {/* Body */}
                            <div className="px-8 py-6">
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    {/* Test Configuration Section */}
                                    <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                                        <div className="flex items-center mb-4">
                                            <i className="fas fa-cog text-blue-600 mr-2"></i>
                                            <h4 className="text-lg font-semibold text-gray-800">Test Configuration</h4>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                    <i className="fas fa-layer-group text-blue-500 mr-2"></i>
                                                    Test Level
                                                </label>
                                                <div className="relative">
                                                    <select
                                                        value={testLevel}
                                                        onChange={(e) => setTestLevel(e.target.value)}
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm appearance-none"
                                                        required
                                                    >
                                                        <option value="A1">A1 - Beginner</option>
                                                        <option value="A2">A2 - Elementary</option>
                                                        <option value="B1">B1 - Intermediate</option>
                                                        <option value="B2">B2 - Upper Intermediate</option>
                                                        <option value="C1">C1 - Advanced</option>
                                                        <option value="C2">C2 - Proficient</option>
                                                    </select>
                                                    <i className="fas fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                                                </div>
                                            </div>
                                            <div>
                                                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                    <i className="fas fa-file-alt text-green-500 mr-2"></i>
                                                    Test Type
                                                </label>
                                                <div className="relative">
                                                    <select
                                                        value={testType}
                                                        onChange={(e) => setTestType(e.target.value)}
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm appearance-none"
                                                        required
                                                    >
                                                        <option value="email">Email Writing</option>
                                                        <option value="letter">Letter Writing</option>
                                                    </select>
                                                    <i className="fas fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Prompt Selection Section */}
                                    <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                                        <div className="flex items-center mb-4">
                                            <i className="fas fa-lightbulb text-yellow-500 mr-2"></i>
                                            <h4 className="text-lg font-semibold text-gray-800">Prompt Configuration</h4>
                                        </div>

                                        {/* Toggle Switch */}
                                        <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200 mb-6">
                                            <div className="flex items-center space-x-3">
                                                <i className="fas fa-magic text-purple-500"></i>
                                                <div>
                                                    <label htmlFor="useCustomPrompt" className="text-sm font-semibold text-gray-800">
                                                        Create Custom Prompt
                                                    </label>
                                                    <p className="text-xs text-gray-500">Build your own test instructions</p>
                                                </div>
                                            </div>
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    id="useCustomPrompt"
                                                    checked={useCustomPrompt}
                                                    onChange={(e) => setUseCustomPrompt(e.target.checked)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </div>

                                        {!useCustomPrompt ? (
                                            <div className="space-y-3">
                                                <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                    <i className="fas fa-list text-indigo-500 mr-2"></i>
                                                    Select Existing Prompt
                                                </label>
                                                {loadingPrompts ? (
                                                    <div className="flex items-center justify-center p-8 bg-white rounded-lg border border-gray-200">
                                                        <div className="flex items-center space-x-2 text-gray-500">
                                                            <i className="fas fa-spinner fa-spin"></i>
                                                            <span>Loading prompts...</span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="relative">
                                                        <select
                                                            value={selectedPrompt}
                                                            onChange={(e) => setSelectedPrompt(e.target.value)}
                                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm appearance-none"
                                                            required={!useCustomPrompt}
                                                        >
                                                            <option value="">Select a prompt template...</option>
                                                            {prompts.map((prompt) => (
                                                                <option key={prompt._id} value={prompt._id}>
                                                                    {prompt.title}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <i className="fas fa-chevron-down absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none"></i>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="space-y-6">
                                                <div>
                                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                        <i className="fas fa-heading text-blue-500 mr-2"></i>
                                                        Custom Prompt Title
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={customTitle}
                                                        onChange={(e) => setCustomTitle(e.target.value)}
                                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm"
                                                        placeholder="Enter a descriptive title for your prompt..."
                                                        required={useCustomPrompt}
                                                    />
                                                </div>
                                                <div>
                                                    <label className="flex items-center text-sm font-medium text-gray-700 mb-3">
                                                        <i className="fas fa-edit text-green-500 mr-2"></i>
                                                        Custom Instructions
                                                    </label>
                                                    <div className="relative">
                                                        <textarea
                                                            value={customInstructions}
                                                            onChange={(e) => setCustomInstructions(e.target.value)}
                                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white shadow-sm resize-none"
                                                            rows="5"
                                                            placeholder="Enter detailed test instructions...\n\nExample:\n- Write a formal email to your manager\n- Include proper greeting and closing\n- Use professional language"
                                                            required={useCustomPrompt}
                                                        />
                                                        <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                                                            {customInstructions.length}/500
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Help Section */}
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <div className="flex items-start space-x-3">
                                            <i className="fas fa-info-circle text-blue-500 mt-0.5"></i>
                                            <div>
                                                <h5 className="text-sm font-semibold text-blue-800 mb-2">Quick Tips</h5>
                                                <ul className="text-xs text-blue-700 space-y-1">
                                                    <li>• Choose the appropriate level based on student proficiency</li>
                                                    <li>• Email tests focus on formal/informal communication</li>
                                                    <li>• Letter tests emphasize structure and formatting</li>
                                                    <li>• Custom prompts allow for specific scenarios and requirements</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex justify-between items-center pt-6 border-t border-gray-200">
                                        <div className="text-xs text-gray-500">
                                            <i className="fas fa-clock mr-1"></i>
                                            Test creation typically takes 2-3 seconds
                                        </div>
                                        <div className="flex space-x-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setShowCreateTestModal(false);
                                                    setSelectedPrompt('');
                                                    setCustomTitle('');
                                                    setCustomInstructions('');
                                                    setUseCustomPrompt(false);
                                                    setTestLevel('A1');
                                                    setTestType('email');
                                                }}
                                                className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors duration-200 flex items-center space-x-2 border border-gray-300"
                                            >
                                                <i className="fas fa-times"></i>
                                                <span>Cancel</span>
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={loading}
                                                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2 shadow-lg"
                                            >
                                                {loading ? (
                                                    <>
                                                        <i className="fas fa-spinner fa-spin"></i>
                                                        <span>Creating Test...</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <i className="fas fa-plus-circle"></i>
                                                        <span>Create Test</span>
                                                    </>
                                                )}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                )}

                {/* Assessment Modal */}
                {/* Assessment Modal */}
                {showAssessmentModal && (
                    <div className="fixed inset-0 bg-gray-900 bg-opacity-75 overflow-y-auto h-full w-full z-50">
                        <div className="min-h-screen px-4 py-8">
                            <div className="relative mx-auto max-w-7xl bg-white rounded-lg shadow-2xl">
                                {/* Header */}
                                <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 rounded-t-lg">
                                    <div className="flex justify-between items-center">
                                        <h3 className="text-xl font-semibold text-white">
                                            {selectedTest?.status === 'Assessed' ? 'Assessment Results' : 'Test Assessment'}
                                        </h3>
                                        <button
                                            onClick={() => {
                                                setShowAssessmentModal(false);
                                                setSelectedTest(null);
                                                setAssessmentData({
                                                    score: '',
                                                    maxScore: '',
                                                    grade: '',
                                                    remarks: '',
                                                    recommendations: ''
                                                });
                                            }}
                                            className="text-white hover:text-gray-200 transition-colors"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                <div className="p-6">
                                    {/* Test Info */}
                                    <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                                            <div>
                                                <span className="font-medium text-gray-600">Student:</span>
                                                <p className="text-gray-900">{selectedTest?.assignedTo?.name || 'N/A'}</p>
                                            </div>
                                            <div>
                                                <span className="font-medium text-gray-600">Test Type:</span>
                                                <p className="text-gray-900 capitalize">{selectedTest?.type || 'N/A'}</p>
                                            </div>
                                            <div>
                                                <span className="font-medium text-gray-600">Level:</span>
                                                <p className="text-gray-900">{selectedTest?.level || 'N/A'}</p>
                                            </div>
                                            <div>
                                                <span className="font-medium text-gray-600">Status:</span>
                                                <p className={`font-semibold ${selectedTest?.status === 'Assessed' ? 'text-green-600' :
                                                    selectedTest?.status === 'In Review' ? 'text-orange-600' : 'text-gray-600'
                                                    }`}>
                                                    {selectedTest?.status || 'N/A'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        {/* Left Column - Test Content */}
                                        <div className="space-y-6">
                                            {/* Test Instructions */}
                                            {selectedTest?.instructions && (
                                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                                    <h4 className="text-lg font-semibold text-blue-800 mb-3">Test Instructions</h4>
                                                    <div className="text-blue-700 whitespace-pre-wrap text-base leading-relaxed">
                                                        {selectedTest.instructions}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Student's Answer */}
                                            {selectedTest?.content && (
                                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                                    <h4 className="text-lg font-semibold text-green-800 mb-3">Student's Answer</h4>
                                                    <div className="bg-white border border-green-200 rounded-md p-4 max-h-96 overflow-y-auto">
                                                        <div className="text-gray-800 whitespace-pre-wrap text-base leading-relaxed">
                                                            {selectedTest.content}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Right Column - Assessment */}
                                        <div className="space-y-6">
                                            {/* Assessment Results (only show if status is 'Assessed') */}
                                            {selectedTest?.status === 'Assessed' && selectedTest?.assessment && (
                                                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                                                    <h4 className="text-lg font-semibold text-purple-800 mb-4">Assessment Results</h4>
                                                    <div className="space-y-4">
                                                        {/* Score Display */}
                                                        <div className="flex items-center justify-between bg-white rounded-lg p-4 border border-purple-200">
                                                            <div className="text-center flex-1">
                                                                <div className="text-3xl font-bold text-purple-600">
                                                                    {selectedTest.assessment.score || 'N/A'}
                                                                </div>
                                                                <div className="text-sm text-gray-600">Score</div>
                                                            </div>
                                                            <div className="text-2xl text-gray-400 mx-4">/</div>
                                                            <div className="text-center flex-1">
                                                                <div className="text-3xl font-bold text-gray-600">
                                                                    {selectedTest.assessment.maxScore || 'N/A'}
                                                                </div>
                                                                <div className="text-sm text-gray-600">Max Score</div>
                                                            </div>
                                                            <div className="ml-6 text-center">
                                                                <div className="text-4xl font-bold text-purple-700">
                                                                    {selectedTest.assessment.grade || 'N/A'}
                                                                </div>
                                                                <div className="text-sm text-gray-600">Grade</div>
                                                            </div>
                                                        </div>

                                                        {/* Remarks */}
                                                        {selectedTest.assessment.remarks && (
                                                            <div className="bg-white rounded-lg p-4 border border-purple-200">
                                                                <h5 className="font-medium text-purple-800 mb-2">Remarks</h5>
                                                                <p className="text-gray-700 text-base leading-relaxed">
                                                                    {selectedTest.assessment.remarks}
                                                                </p>
                                                            </div>
                                                        )}

                                                        {/* Recommendations */}
                                                        {selectedTest.assessment.recommendations && (
                                                            <div className="bg-white rounded-lg p-4 border border-purple-200">
                                                                <h5 className="font-medium text-purple-800 mb-2">Recommendations</h5>
                                                                <p className="text-gray-700 text-base leading-relaxed">
                                                                    {selectedTest.assessment.recommendations}
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Assessment Form (only show if status is 'In Review') */}
                                            {selectedTest?.status === 'In Review' && (
                                                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                                                    <h4 className="text-lg font-semibold text-orange-800 mb-4">Assessment Form</h4>
                                                    <div className="space-y-4">
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                    Score
                                                                </label>
                                                                <input
                                                                    type="number"
                                                                    value={assessmentData.score}
                                                                    onChange={(e) => setAssessmentData({ ...assessmentData, score: e.target.value })}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                    placeholder="Enter score"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                    Max Score
                                                                </label>
                                                                <input
                                                                    type="number"
                                                                    value={assessmentData.maxScore}
                                                                    onChange={(e) => setAssessmentData({ ...assessmentData, maxScore: e.target.value })}
                                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                    placeholder="Enter max score"
                                                                />
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Grade
                                                            </label>
                                                            <input
                                                                type="text"
                                                                value={assessmentData.grade}
                                                                onChange={(e) => setAssessmentData({ ...assessmentData, grade: e.target.value })}
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                placeholder="Enter grade (e.g., A, B, C)"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Remarks
                                                            </label>
                                                            <textarea
                                                                value={assessmentData.remarks}
                                                                onChange={(e) => setAssessmentData({ ...assessmentData, remarks: e.target.value })}
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                rows="4"
                                                                placeholder="Enter remarks"
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                                Recommendations
                                                            </label>
                                                            <textarea
                                                                value={assessmentData.recommendations}
                                                                onChange={(e) => setAssessmentData({ ...assessmentData, recommendations: e.target.value })}
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-orange-500"
                                                                rows="4"
                                                                placeholder="Enter recommendations"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Message for other statuses */}
                                            {selectedTest?.status !== 'In Review' && selectedTest?.status !== 'Assessed' && (
                                                <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 text-center">
                                                    <div className="text-gray-500">
                                                        <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                                        </svg>
                                                        <p className="text-lg font-medium text-gray-600">Test Status: {selectedTest?.status}</p>
                                                        <p className="text-sm text-gray-500 mt-1">

                                                            {selectedTest?.status === 'Completed' && 'This test has been completed but not yet submitted for review.'}
                                                            {!selectedTest?.status && 'Test status information is not available.'}
                                                        </p>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Buttons (only show for 'In Review' status) */}
                                    {selectedTest?.status === 'In Review' && (
                                        <div className="flex justify-end space-x-3 mt-8 pt-6 border-t border-gray-200">
                                            <button
                                                onClick={() => {
                                                    setShowAssessmentModal(false);
                                                    setSelectedTest(null);
                                                    setAssessmentData({
                                                        score: '',
                                                        maxScore: '',
                                                        grade: '',
                                                        remarks: '',
                                                        recommendations: ''
                                                    });
                                                }}
                                                className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleSaveAssessment}
                                                disabled={loading}
                                                className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
                                            >
                                                {loading ? 'Saving...' : 'Save Assessment'}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {showUpdateModal && (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                        <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                            <div className="mt-3">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Update Test</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Assign to User
                                        </label>
                                        <select
                                            value={assignedUser}
                                            onChange={(e) => setAssignedUser(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            <option value="">Select user...</option>
                                            {availableUsers.map((user) => (
                                                <option key={user._id} value={user._id}>
                                                    {user.displayName}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    {selectedTest?.content && (
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                User's Answer (Read-only)
                                            </label>
                                            <div className="w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-sm text-gray-700 max-h-32 overflow-y-auto">
                                                {selectedTest.content}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                <div className="flex justify-end space-x-3 mt-6">
                                    <button
                                        onClick={() => {
                                            setShowUpdateModal(false);
                                            setSelectedTest(null);
                                            setAssignedUser('');
                                            setAssessment({
                                                score: '',
                                                maxScore: '',
                                                grade: '',
                                                remarks: '',
                                                recommendations: ''
                                            });
                                        }}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={prepareUpdate}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                    >
                                        Update
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}


                {showConfirmModal && (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                        <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                            <div className="mt-3">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">Confirm Update</h3>
                                <p className="text-sm text-gray-600 mb-4">
                                    Are you sure you want to update this test with the following changes?
                                </p>
                                <div className="bg-gray-50 p-3 rounded-md mb-4 text-sm">
                                    {pendingUpdate?.status && <p><strong>Status:</strong> {pendingUpdate.status}</p>}
                                    {pendingUpdate?.assignedTo && <p><strong>Assigned to:</strong> {pendingUpdate.assignedTo.name}</p>}
                                </div>
                                <div className="flex justify-end space-x-3">
                                    <button
                                        onClick={() => {
                                            setShowConfirmModal(false);
                                            setPendingUpdate(null);
                                        }}
                                        className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={confirmUpdate}
                                        disabled={loading}
                                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                                    >
                                        {loading ? 'Updating...' : 'Confirm'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {showResultModal && (
                    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
                        <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                            <div className="mt-3">
                                <div className="flex items-center mb-4">
                                    {resultType === 'success' ? (
                                        <div className="flex-shrink-0 w-10 h-10 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                                            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                                            </svg>
                                        </div>
                                    ) : (
                                        <div className="flex-shrink-0 w-10 h-10 mx-auto bg-red-100 rounded-full flex items-center justify-center">
                                            <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                                            </svg>
                                        </div>
                                    )}
                                </div>
                                <h3 className={`text-lg font-medium mb-4 text-center ${resultType === 'success' ? 'text-green-900' : 'text-red-900'}`}>
                                    {resultType === 'success' ? 'Success' : 'Error'}
                                </h3>
                                <p className="text-sm text-gray-600 mb-4 text-center">{resultMessage}</p>
                                <div className="flex justify-center">
                                    <button
                                        onClick={() => setShowResultModal(false)}
                                        className={`px-6 py-2 text-white rounded-md transition-colors ${
                                            resultType === 'success' 
                                                ? 'bg-green-600 hover:bg-green-700' 
                                                : 'bg-red-600 hover:bg-red-700'
                                        }`}
                                    >
                                        OK
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TestsTab;