---
skill: world-class-coding
description: Write production-grade frontend and backend code at Google/Meta engineering standards. Focus on performance, scalability, maintainability, and security. Zero technical debt, maximum efficiency.
version: 1.0
tags: [coding, frontend, backend, best-practices, google, meta, production-grade]
---

# World-Class Full-Stack Coding Skill

## Purpose

This skill guides you to write code at the level of senior engineers at Google, Meta, and other top tech companies. Every line of code should be:
- **Production-ready** (no TODO, no placeholders)
- **Performant** (optimized, no unnecessary operations)
- **Secure** (validated, sanitized, protected)
- **Testable** (isolated, mockable, verifiable)
- **Maintainable** (readable, documented, modular)

## Core Principles (The Google/Meta Way)

### 1. Code is Read 10x More Than Written
```
✅ Optimize for readability, not brevity
✅ Use descriptive names (getUserByEmail vs get)
✅ Write self-documenting code
✅ Add comments for WHY, not WHAT
❌ Clever one-liners that save 2 lines but cost 30 minutes
```

### 2. Performance is a Feature
```
✅ Big-O complexity matters
✅ Cache expensive operations
✅ Avoid N+1 queries
✅ Minimize re-renders (React)
✅ Lazy load when appropriate
❌ "We'll optimize later" (you won't)
```

### 3. Security is Not Optional
```
✅ Validate all inputs
✅ Parameterize queries (no string concatenation)
✅ Escape outputs
✅ Use security headers
✅ Implement proper authentication/authorization
❌ Trust any user input (ever)
```

### 4. Testing is Documentation
```
✅ Write tests first (TDD)
✅ Cover edge cases
✅ Test behavior, not implementation
✅ Use meaningful test names
❌ Mock everything (test real behavior)
```

### 5. Fail Fast, Fail Loud
```
✅ Validate early (at API boundary)
✅ Throw descriptive errors
✅ Use type systems (TypeScript, Java types)
✅ Add runtime validation
❌ Silent failures or generic errors
```

---

## Frontend Development (React/Modern JS)

### Phase 1: Component Architecture

#### 1.1 Component Design Principles

**Single Responsibility**:
```jsx
// ❌ Bad: Component does too much
function UserDashboard() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [notifications, setNotifications] = useState([]);
  
  useEffect(() => {
    fetchUser();
    fetchProjects();
    fetchNotifications();
  }, []);
  
  return (
    <div>
      <UserProfile user={user} />
      <ProjectList projects={projects} />
      <NotificationBell notifications={notifications} />
    </div>
  );
}

// ✅ Good: Split into focused components
function UserDashboard() {
  return (
    <div>
      <UserProfileContainer />
      <ProjectListContainer />
      <NotificationBellContainer />
    </div>
  );
}

function UserProfileContainer() {
  const { data: user, isLoading, error } = useUser();
  
  if (isLoading) return <Skeleton />;
  if (error) return <ErrorMessage error={error} />;
  
  return <UserProfile user={user} />;
}
```

**Component Composition**:
```jsx
// ✅ Composition over inheritance
function Card({ children, title, actions }) {
  return (
    <div className="card">
      <div className="card-header">
        <h3>{title}</h3>
        {actions && <div className="card-actions">{actions}</div>}
      </div>
      <div className="card-body">{children}</div>
    </div>
  );
}

// Usage - highly reusable
<Card 
  title="Project Details" 
  actions={<Button>Edit</Button>}
>
  <ProjectForm />
</Card>
```

#### 1.2 State Management (Google/Meta Pattern)

**Local State First**:
```jsx
// ✅ Use local state for UI-only state
function SearchInput({ onSearch }) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(query);
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={isFocused ? 'focused' : ''}
      />
    </form>
  );
}
```

**Context for Shared State**:
```jsx
// ✅ Context for app-wide state
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // Restore session on mount
    restoreSession().then(setUser).finally(() => setIsLoading(false));
  }, []);
  
  const login = async (credentials) => {
    const user = await authService.login(credentials);
    setUser(user);
    return user;
  };
  
  const logout = async () => {
    await authService.logout();
    setUser(null);
  };
  
  const value = { user, isLoading, login, logout };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for consuming
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
```

**Server State Management**:
```jsx
// ✅ Use React Query for server state
function ProjectList() {
  const {
    data: projects,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['projects'],
    queryFn: () => projectService.getProjects(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 10 * 60 * 1000, // 10 minutes
    retry: 3
  });
  
  if (isLoading) return <LoadingSkeleton />;
  if (error) return <ErrorMessage error={error} onRetry={refetch} />;
  
  return (
    <div>
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
```

#### 1.3 Performance Optimization

**Memoization Strategy**:
```jsx
// ✅ Memoize expensive computations
function ProjectStats({ projects }) {
  const stats = useMemo(() => {
    return {
      total: projects.length,
      active: projects.filter(p => p.status === 'ACTIVE').length,
      completed: projects.filter(p => p.status === 'COMPLETED').length,
      totalBudget: projects.reduce((sum, p) => sum + p.budget, 0)
    };
  }, [projects]); // Recalculate only when projects change
  
  return <StatsDisplay stats={stats} />;
}

// ✅ Memoize callbacks
function TodoList({ todos, onToggle, onDelete }) {
  return (
    <ul>
      {todos.map(todo => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={useCallback(() => onToggle(todo.id), [todo.id, onToggle])}
          onDelete={useCallback(() => onDelete(todo.id), [todo.id, onDelete])}
        />
      ))}
    </ul>
  );
}

// ✅ Memo component to prevent unnecessary re-renders
const TodoItem = memo(function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li>
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={onToggle}
      />
      <span>{todo.title}</span>
      <button onClick={onDelete}>Delete</button>
    </li>
  );
});
```

**Virtual Scrolling for Large Lists**:
```jsx
import { FixedSizeList } from 'react-window';

// ✅ Virtual scrolling for 1000+ items
function LargeProjectList({ projects }) {
  const Row = ({ index, style }) => {
    const project = projects[index];
    return (
      <div style={style}>
        <ProjectCard project={project} />
      </div>
    );
  };
  
  return (
    <FixedSizeList
      height={600}
      itemCount={projects.length}
      itemSize={120}
      width="100%"
    >
      {Row}
    </FixedSizeList>
  );
}
```

**Code Splitting & Lazy Loading**:
```jsx
// ✅ Lazy load heavy components
const ProjectDetails = lazy(() => import('./ProjectDetails'));
const ReportDashboard = lazy(() => import('./ReportDashboard'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/projects/:id" element={<ProjectDetails />} />
        <Route path="/reports" element={<ReportDashboard />} />
      </Routes>
    </Suspense>
  );
}
```

#### 1.4 Error Handling (Production-Grade)

**Error Boundary**:
```jsx
// ✅ Catch React errors gracefully
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, errorInfo) {
    // Log to monitoring service
    logErrorToService(error, errorInfo);
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          error={this.state.error}
          onReset={() => this.setState({ hasError: false, error: null })}
        />
      );
    }
    
    return this.props.children;
  }
}

// Usage
function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Routes />
      </Router>
    </ErrorBoundary>
  );
}
```

**API Error Handling**:
```jsx
// ✅ Standardized error handling
async function handleApiCall(apiFunction, errorContext) {
  try {
    return await apiFunction();
  } catch (error) {
    // Network error
    if (!error.response) {
      toast.error('Network error. Please check your connection.');
      throw new NetworkError('Network request failed', error);
    }
    
    // HTTP errors
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        toast.error(data.message || 'Invalid request');
        break;
      case 401:
        // Redirect to login
        window.location.href = '/login';
        break;
      case 403:
        toast.error('You do not have permission for this action');
        break;
      case 404:
        toast.error(`${errorContext} not found`);
        break;
      case 500:
        toast.error('Server error. Please try again later.');
        logErrorToService(error);
        break;
      default:
        toast.error('An unexpected error occurred');
    }
    
    throw error;
  }
}

// Usage
async function deleteProject(id) {
  await handleApiCall(
    () => projectService.delete(id),
    'Project'
  );
}
```

#### 1.5 Custom Hooks (Reusable Logic)

**Data Fetching Hook**:
```jsx
// ✅ Reusable data fetching pattern
function useResource(resourceFn, dependencies = []) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await resourceFn();
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, dependencies);
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  return { data, isLoading, error, refetch: fetchData };
}

// Usage
function ProjectDetails({ projectId }) {
  const { data: project, isLoading, error } = useResource(
    () => projectService.getById(projectId),
    [projectId]
  );
  
  if (isLoading) return <Skeleton />;
  if (error) return <ErrorMessage error={error} />;
  
  return <ProjectView project={project} />;
}
```

**Form Hook with Validation**:
```jsx
// ✅ Robust form handling
function useForm(initialValues, validationSchema, onSubmit) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleChange = (name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    
    // Clear error on change
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  };
  
  const handleBlur = (name) => {
    setTouched(prev => ({ ...prev, [name]: true }));
    
    // Validate on blur
    const error = validationSchema[name]?.(values[name], values);
    if (error) {
      setErrors(prev => ({ ...prev, [name]: error }));
    }
  };
  
  const validate = () => {
    const newErrors = {};
    
    Object.keys(validationSchema).forEach(field => {
      const error = validationSchema[field](values[field], values);
      if (error) {
        newErrors[field] = error;
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    // Mark all as touched
    setTouched(
      Object.keys(values).reduce((acc, key) => ({ ...acc, [key]: true }), {})
    );
    
    if (!validate()) {
      return;
    }
    
    setIsSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const reset = () => {
    setValues(initialValues);
    setErrors({});
    setTouched({});
  };
  
  return {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    reset
  };
}

// Usage
function ProjectForm({ project, onSubmit }) {
  const {
    values,
    errors,
    touched,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit
  } = useForm(
    {
      name: project?.name || '',
      budget: project?.budget || '',
      startDate: project?.startDate || ''
    },
    {
      name: (value) => !value ? 'Name is required' : null,
      budget: (value) => {
        if (!value) return 'Budget is required';
        if (isNaN(value) || value <= 0) return 'Budget must be a positive number';
        return null;
      },
      startDate: (value) => !value ? 'Start date is required' : null
    },
    onSubmit
  );
  
  return (
    <form onSubmit={handleSubmit}>
      <Input
        name="name"
        value={values.name}
        onChange={(e) => handleChange('name', e.target.value)}
        onBlur={() => handleBlur('name')}
        error={touched.name && errors.name}
      />
      <Input
        name="budget"
        type="number"
        value={values.budget}
        onChange={(e) => handleChange('budget', e.target.value)}
        onBlur={() => handleBlur('budget')}
        error={touched.budget && errors.budget}
      />
      <Input
        name="startDate"
        type="date"
        value={values.startDate}
        onChange={(e) => handleChange('startDate', e.target.value)}
        onBlur={() => handleBlur('startDate')}
        error={touched.startDate && errors.startDate}
      />
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}
```

---

## Backend Development (Spring Boot/Java)

### Phase 2: API Layer Design

#### 2.1 Controller Best Practices

**RESTful Design**:
```java
// ✅ Clean, RESTful controller
@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
@Validated
public class ProjectController {
    
    private final ProjectService projectService;
    private final ProjectMapper projectMapper;
    
    @GetMapping
    @RequireCapability(Capability.PROJECT_VIEW_OPERATIONAL)
    public ResponseEntity<PageResponse<ProjectResponse>> listProjects(
            @RequestParam(defaultValue = "0") @Min(0) int page,
            @RequestParam(defaultValue = "20") @Min(1) @Max(100) int size,
            @RequestParam(required = false) ProjectStatus status) {
        
        Page<Project> projects = projectService.findAll(page, size, status);
        PageResponse<ProjectResponse> response = PageResponse.of(
            projects.map(projectMapper::toResponse)
        );
        
        return ResponseEntity.ok(response);
    }
    
    @PostMapping
    @RequireCapability(Capability.PROJECT_CREATE)
    public ResponseEntity<ProjectResponse> createProject(
            @Valid @RequestBody ProjectRequest request) {
        
        Project project = projectService.create(request);
        ProjectResponse response = projectMapper.toResponse(project);
        
        return ResponseEntity
            .created(URI.create("/api/projects/" + project.getId()))
            .body(response);
    }
    
    @GetMapping("/{id}")
    @RequireCapability(Capability.PROJECT_VIEW_OPERATIONAL)
    public ResponseEntity<ProjectResponse> getProject(
            @PathVariable @NotNull UUID id) {
        
        Project project = projectService.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project", id));
        
        return ResponseEntity.ok(projectMapper.toResponse(project));
    }
    
    @PutMapping("/{id}")
    @RequireCapability(Capability.PROJECT_UPDATE)
    public ResponseEntity<ProjectResponse> updateProject(
            @PathVariable @NotNull UUID id,
            @Valid @RequestBody ProjectRequest request) {
        
        Project project = projectService.update(id, request);
        return ResponseEntity.ok(projectMapper.toResponse(project));
    }
    
    @DeleteMapping("/{id}")
    @RequireCapability(Capability.PROJECT_CLOSE)
    public ResponseEntity<Void> deleteProject(@PathVariable @NotNull UUID id) {
        projectService.delete(id);
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/{id}/approve")
    @RequireCapability(Capability.PROJECT_APPROVE)
    public ResponseEntity<ProjectResponse> approveProject(
            @PathVariable @NotNull UUID id) {
        
        Project project = projectService.approve(id);
        return ResponseEntity.ok(projectMapper.toResponse(project));
    }
}
```

**Request Validation**:
```java
// ✅ Comprehensive validation
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProjectRequest {
    
    @NotBlank(message = "Project name is required")
    @Size(min = 3, max = 200, message = "Project name must be between 3 and 200 characters")
    private String name;
    
    @Size(max = 50, message = "Project code cannot exceed 50 characters")
    private String code;
    
    @NotNull(message = "Client ID is required")
    private UUID clientId;
    
    @NotNull(message = "Start date is required")
    @Future(message = "Start date must be in the future")
    private LocalDate startDate;
    
    @Future(message = "End date must be in the future")
    private LocalDate endDate;
    
    @NotNull(message = "Budget is required")
    @DecimalMin(value = "0.01", message = "Budget must be greater than 0")
    @Digits(integer = 13, fraction = 2, message = "Budget format is invalid")
    private BigDecimal budget;
    
    @NotNull(message = "Status is required")
    private ProjectStatus status;
    
    @AssertTrue(message = "End date must be after start date")
    private boolean isEndDateAfterStartDate() {
        if (startDate == null || endDate == null) {
            return true; // Let @NotNull handle null values
        }
        return endDate.isAfter(startDate);
    }
}
```

#### 2.2 Service Layer (Business Logic)

**Clean Service Pattern**:
```java
// ✅ Transaction boundaries, error handling, business logic
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class ProjectService {
    
    private final ProjectRepository projectRepository;
    private final ClientRepository clientRepository;
    private final EventPublisher eventPublisher;
    private final ProjectValidator projectValidator;
    
    public Page<Project> findAll(int page, int size, ProjectStatus status) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        
        if (status != null) {
            return projectRepository.findByStatus(status, pageable);
        }
        
        return projectRepository.findAll(pageable);
    }
    
    public Optional<Project> findById(UUID id) {
        return projectRepository.findById(id);
    }
    
    @Transactional
    public Project create(ProjectRequest request) {
        log.info("Creating project: {}", request.getName());
        
        // Validate business rules
        projectValidator.validateCreate(request);
        
        // Verify client exists
        Client client = clientRepository.findById(request.getClientId())
            .orElseThrow(() -> new ResourceNotFoundException("Client", request.getClientId()));
        
        // Create entity
        Project project = Project.builder()
            .name(request.getName())
            .code(request.getCode())
            .client(client)
            .startDate(request.getStartDate())
            .endDate(request.getEndDate())
            .budget(request.getBudget())
            .status(ProjectStatus.DRAFT)
            .tenantId(TenantContext.getCurrentTenant())
            .build();
        
        // Save
        project = projectRepository.save(project);
        
        // Publish event
        eventPublisher.publish(new ProjectCreatedEvent(project));
        
        log.info("Project created successfully: {}", project.getId());
        return project;
    }
    
    @Transactional
    public Project update(UUID id, ProjectRequest request) {
        log.info("Updating project: {}", id);
        
        Project project = findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project", id));
        
        // Validate state transition
        projectValidator.validateUpdate(project, request);
        
        // Update fields
        project.setName(request.getName());
        project.setCode(request.getCode());
        project.setStartDate(request.getStartDate());
        project.setEndDate(request.getEndDate());
        project.setBudget(request.getBudget());
        
        // Update client if changed
        if (!project.getClient().getId().equals(request.getClientId())) {
            Client newClient = clientRepository.findById(request.getClientId())
                .orElseThrow(() -> new ResourceNotFoundException("Client", request.getClientId()));
            project.setClient(newClient);
        }
        
        project = projectRepository.save(project);
        
        // Publish event
        eventPublisher.publish(new ProjectUpdatedEvent(project));
        
        log.info("Project updated successfully: {}", id);
        return project;
    }
    
    @Transactional
    public void delete(UUID id) {
        log.info("Deleting project: {}", id);
        
        Project project = findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project", id));
        
        // Validate can delete
        projectValidator.validateDelete(project);
        
        // Soft delete
        project.setDeleted(true);
        project.setDeletedAt(LocalDateTime.now());
        projectRepository.save(project);
        
        // Publish event
        eventPublisher.publish(new ProjectDeletedEvent(project));
        
        log.info("Project deleted successfully: {}", id);
    }
    
    @Transactional
    public Project approve(UUID id) {
        log.info("Approving project: {}", id);
        
        Project project = findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Project", id));
        
        // Validate can approve
        if (project.getStatus() != ProjectStatus.DRAFT) {
            throw new BusinessException("Only DRAFT projects can be approved");
        }
        
        project.setStatus(ProjectStatus.ACTIVE);
        project = projectRepository.save(project);
        
        // Publish event
        eventPublisher.publish(new ProjectApprovedEvent(project));
        
        // Send notifications
        notificationService.notifyProjectApproved(project);
        
        log.info("Project approved successfully: {}", id);
        return project;
    }
}
```

**Business Validation**:
```java
// ✅ Separate validation logic
@Component
@RequiredArgsConstructor
public class ProjectValidator {
    
    private final ProjectRepository projectRepository;
    
    public void validateCreate(ProjectRequest request) {
        // Check for duplicate project code
        if (request.getCode() != null) {
            boolean exists = projectRepository.existsByCodeAndTenantId(
                request.getCode(),
                TenantContext.getCurrentTenant()
            );
            
            if (exists) {
                throw new BusinessException(
                    "Project code already exists: " + request.getCode()
                );
            }
        }
        
        // Validate dates
        if (request.getStartDate().isBefore(LocalDate.now())) {
            throw new BusinessException("Start date cannot be in the past");
        }
        
        // Validate budget
        if (request.getBudget().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("Budget must be greater than zero");
        }
    }
    
    public void validateUpdate(Project project, ProjectRequest request) {
        // Cannot update completed projects
        if (project.getStatus() == ProjectStatus.COMPLETED) {
            throw new BusinessException("Cannot update completed projects");
        }
        
        // Cannot change project code if already active
        if (project.getStatus() == ProjectStatus.ACTIVE && 
            !Objects.equals(project.getCode(), request.getCode())) {
            throw new BusinessException("Cannot change project code for active projects");
        }
    }
    
    public void validateDelete(Project project) {
        // Cannot delete if has active workers
        long activeWorkerCount = workerDeploymentRepository
            .countByProjectIdAndStatus(project.getId(), DeploymentStatus.ACTIVE);
        
        if (activeWorkerCount > 0) {
            throw new BusinessException(
                "Cannot delete project with active workers. Remove workers first."
            );
        }
        
        // Cannot delete if has pending invoices
        boolean hasPendingInvoices = invoiceRepository
            .existsByProjectIdAndStatusIn(
                project.getId(),
                Arrays.asList(InvoiceStatus.DRAFT, InvoiceStatus.SENT)
            );
        
        if (hasPendingInvoices) {
            throw new BusinessException(
                "Cannot delete project with pending invoices. Close invoices first."
            );
        }
    }
}
```

#### 2.3 Repository Layer (Data Access)

**Efficient Queries**:
```java
// ✅ Optimized repository with custom queries
@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {
    
    // Simple query method
    Page<Project> findByStatus(ProjectStatus status, Pageable pageable);
    
    // Custom query with JOIN FETCH (avoid N+1)
    @Query("""
        SELECT DISTINCT p FROM Project p
        LEFT JOIN FETCH p.client
        LEFT JOIN FETCH p.projectManager
        WHERE p.tenantId = :tenantId
        AND p.isDeleted = false
        """)
    List<Project> findAllWithRelations(@Param("tenantId") UUID tenantId);
    
    // Efficient existence check
    boolean existsByCodeAndTenantId(String code, UUID tenantId);
    
    // Count query
    @Query("SELECT COUNT(p) FROM Project p WHERE p.tenantId = :tenantId AND p.status = :status")
    long countByTenantAndStatus(
        @Param("tenantId") UUID tenantId,
        @Param("status") ProjectStatus status
    );
    
    // Complex query with specifications
    @Query("""
        SELECT p FROM Project p
        WHERE p.tenantId = :tenantId
        AND (:status IS NULL OR p.status = :status)
        AND (:clientId IS NULL OR p.client.id = :clientId)
        AND (:searchTerm IS NULL OR LOWER(p.name) LIKE LOWER(CONCAT('%', :searchTerm, '%')))
        AND p.isDeleted = false
        ORDER BY p.createdAt DESC
        """)
    Page<Project> searchProjects(
        @Param("tenantId") UUID tenantId,
        @Param("status") ProjectStatus status,
        @Param("clientId") UUID clientId,
        @Param("searchTerm") String searchTerm,
        Pageable pageable
    );
    
    // Native query for complex aggregations
    @Query(value = """
        SELECT 
            p.status,
            COUNT(*) as count,
            SUM(p.budget) as total_budget
        FROM projects p
        WHERE p.tenant_id = :tenantId
        AND p.is_deleted = false
        GROUP BY p.status
        """, nativeQuery = true)
    List<ProjectStatistics> getProjectStatistics(@Param("tenantId") UUID tenantId);
    
    // Batch update
    @Modifying
    @Query("UPDATE Project p SET p.status = :newStatus WHERE p.status = :oldStatus AND p.endDate < :date")
    int updateExpiredProjects(
        @Param("oldStatus") ProjectStatus oldStatus,
        @Param("newStatus") ProjectStatus newStatus,
        @Param("date") LocalDate date
    );
}
```

**Specification Pattern (Dynamic Queries)**:
```java
// ✅ Type-safe dynamic queries
public class ProjectSpecifications {
    
    public static Specification<Project> hasTenantId(UUID tenantId) {
        return (root, query, cb) -> cb.equal(root.get("tenantId"), tenantId);
    }
    
    public static Specification<Project> hasStatus(ProjectStatus status) {
        return (root, query, cb) -> status == null ? 
            null : cb.equal(root.get("status"), status);
    }
    
    public static Specification<Project> hasClient(UUID clientId) {
        return (root, query, cb) -> clientId == null ?
            null : cb.equal(root.get("client").get("id"), clientId);
    }
    
    public static Specification<Project> nameContains(String searchTerm) {
        return (root, query, cb) -> searchTerm == null || searchTerm.isBlank() ?
            null : cb.like(cb.lower(root.get("name")), "%" + searchTerm.toLowerCase() + "%");
    }
    
    public static Specification<Project> isNotDeleted() {
        return (root, query, cb) -> cb.isFalse(root.get("isDeleted"));
    }
    
    public static Specification<Project> budgetGreaterThan(BigDecimal minBudget) {
        return (root, query, cb) -> minBudget == null ?
            null : cb.greaterThanOrEqualTo(root.get("budget"), minBudget);
    }
}

// Usage in service
public Page<Project> searchProjects(ProjectSearchCriteria criteria, Pageable pageable) {
    Specification<Project> spec = Specification
        .where(ProjectSpecifications.hasTenantId(TenantContext.getCurrentTenant()))
        .and(ProjectSpecifications.hasStatus(criteria.getStatus()))
        .and(ProjectSpecifications.hasClient(criteria.getClientId()))
        .and(ProjectSpecifications.nameContains(criteria.getSearchTerm()))
        .and(ProjectSpecifications.budgetGreaterThan(criteria.getMinBudget()))
        .and(ProjectSpecifications.isNotDeleted());
    
    return projectRepository.findAll(spec, pageable);
}
```

#### 2.4 Security Implementation

**Method-Level Security**:
```java
// ✅ Capability-based authorization
@Aspect
@Component
@RequiredArgsConstructor
@Slf4j
public class CapabilityAspect {
    
    private final RoleCapabilityService roleCapabilityService;
    
    @Before("@annotation(requireCapability)")
    public void checkCapability(JoinPoint joinPoint, RequireCapability requireCapability) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new UnauthorizedException("User not authenticated");
        }
        
        User user = (User) authentication.getPrincipal();
        Set<Capability> userCapabilities = user.getRoles().stream()
            .flatMap(role -> roleCapabilityService.getCapabilitiesForRole(role).stream())
            .collect(Collectors.toSet());
        
        Capability[] requiredCapabilities = requireCapability.value();
        boolean requireAll = requireCapability.requireAll();
        
        boolean hasAccess = requireAll 
            ? Arrays.stream(requiredCapabilities).allMatch(userCapabilities::contains)
            : Arrays.stream(requiredCapabilities).anyMatch(userCapabilities::contains);
        
        if (!hasAccess) {
            log.warn("Access denied for user {} to method {}", 
                user.getEmail(), joinPoint.getSignature().getName());
            throw new ForbiddenException("Insufficient permissions");
        }
    }
}
```

**Input Sanitization**:
```java
// ✅ Sanitize all user input
@Component
public class InputSanitizer {
    
    private static final Pattern HTML_PATTERN = Pattern.compile("<[^>]*>");
    private static final Pattern SCRIPT_PATTERN = Pattern.compile("<script[^>]*>.*?</script>", Pattern.CASE_INSENSITIVE);
    
    public String sanitizeHtml(String input) {
        if (input == null) return null;
        
        // Remove script tags
        String sanitized = SCRIPT_PATTERN.matcher(input).replaceAll("");
        
        // Remove HTML tags
        sanitized = HTML_PATTERN.matcher(sanitized).replaceAll("");
        
        // Escape special characters
        return StringEscapeUtils.escapeHtml4(sanitized);
    }
    
    public String sanitizeSql(String input) {
        if (input == null) return null;
        
        // Remove SQL keywords and special characters
        return input.replaceAll("['\"\\\\;]", "");
    }
    
    public String sanitizePath(String input) {
        if (input == null) return null;
        
        // Prevent path traversal
        return input.replaceAll("\\.\\.", "").replaceAll("[/\\\\]", "");
    }
}
```

**SQL Injection Prevention**:
```java
// ✅ Always use parameterized queries
@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
    
    // ✅ Good: Parameterized query
    @Query("SELECT u FROM User u WHERE u.email = :email AND u.tenantId = :tenantId")
    Optional<User> findByEmailAndTenant(
        @Param("email") String email,
        @Param("tenantId") UUID tenantId
    );
    
    // ❌ Bad: String concatenation (DON'T DO THIS!)
    // @Query("SELECT u FROM User u WHERE u.email = '" + email + "'")
}

// For dynamic queries, use Criteria API or Specifications
public List<User> searchUsers(String searchTerm) {
    CriteriaBuilder cb = entityManager.getCriteriaBuilder();
    CriteriaQuery<User> query = cb.createQuery(User.class);
    Root<User> root = query.from(User.class);
    
    Predicate searchPredicate = cb.or(
        cb.like(cb.lower(root.get("firstName")), "%" + searchTerm.toLowerCase() + "%"),
        cb.like(cb.lower(root.get("lastName")), "%" + searchTerm.toLowerCase() + "%"),
        cb.like(cb.lower(root.get("email")), "%" + searchTerm.toLowerCase() + "%")
    );
    
    query.where(searchPredicate);
    
    return entityManager.createQuery(query).getResultList();
}
```

---

## Testing Strategy (Google/Meta Standards)

### Phase 3: Comprehensive Testing

#### 3.1 Unit Testing (Backend)

**Service Layer Tests**:
```java
// ✅ Comprehensive unit tests
@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {
    
    @Mock
    private ProjectRepository projectRepository;
    
    @Mock
    private ClientRepository clientRepository;
    
    @Mock
    private EventPublisher eventPublisher;
    
    @Mock
    private ProjectValidator projectValidator;
    
    @InjectMocks
    private ProjectService projectService;
    
    @Test
    @DisplayName("Should create project successfully")
    void shouldCreateProjectSuccessfully() {
        // Given
        UUID clientId = UUID.randomUUID();
        ProjectRequest request = ProjectRequest.builder()
            .name("Test Project")
            .code("TP001")
            .clientId(clientId)
            .startDate(LocalDate.now().plusDays(1))
            .endDate(LocalDate.now().plusDays(30))
            .budget(new BigDecimal("100000.00"))
            .build();
        
        Client client = new Client();
        client.setId(clientId);
        
        when(clientRepository.findById(clientId)).thenReturn(Optional.of(client));
        when(projectRepository.save(any(Project.class))).thenAnswer(i -> i.getArgument(0));
        
        // When
        Project result = projectService.create(request);
        
        // Then
        assertNotNull(result);
        assertEquals("Test Project", result.getName());
        assertEquals("TP001", result.getCode());
        assertEquals(ProjectStatus.DRAFT, result.getStatus());
        
        verify(projectValidator).validateCreate(request);
        verify(clientRepository).findById(clientId);
        verify(projectRepository).save(any(Project.class));
        verify(eventPublisher).publish(any(ProjectCreatedEvent.class));
    }
    
    @Test
    @DisplayName("Should throw exception when client not found")
    void shouldThrowExceptionWhenClientNotFound() {
        // Given
        UUID clientId = UUID.randomUUID();
        ProjectRequest request = ProjectRequest.builder()
            .clientId(clientId)
            .build();
        
        when(clientRepository.findById(clientId)).thenReturn(Optional.empty());
        
        // When & Then
        assertThrows(ResourceNotFoundException.class, () -> {
            projectService.create(request);
        });
        
        verify(clientRepository).findById(clientId);
        verify(projectRepository, never()).save(any());
    }
    
    @Test
    @DisplayName("Should update project successfully")
    void shouldUpdateProjectSuccessfully() {
        // Given
        UUID projectId = UUID.randomUUID();
        Project existingProject = Project.builder()
            .id(projectId)
            .name("Old Name")
            .status(ProjectStatus.DRAFT)
            .build();
        
        ProjectRequest request = ProjectRequest.builder()
            .name("New Name")
            .clientId(existingProject.getClient().getId())
            .build();
        
        when(projectRepository.findById(projectId)).thenReturn(Optional.of(existingProject));
        when(projectRepository.save(any(Project.class))).thenAnswer(i -> i.getArgument(0));
        
        // When
        Project result = projectService.update(projectId, request);
        
        // Then
        assertEquals("New Name", result.getName());
        verify(projectValidator).validateUpdate(existingProject, request);
        verify(eventPublisher).publish(any(ProjectUpdatedEvent.class));
    }
}
```

#### 3.2 Integration Testing

**API Integration Tests**:
```java
// ✅ Full integration test with database
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@AutoConfigureTestDatabase
@Transactional
class ProjectControllerIntegrationTest {
    
    @Autowired
    private TestRestTemplate restTemplate;
    
    @Autowired
    private ProjectRepository projectRepository;
    
    @Autowired
    private ClientRepository clientRepository;
    
    private String authToken;
    
    @BeforeEach
    void setUp() {
        authToken = loginAsAdmin();
    }
    
    @Test
    void shouldCreateProjectSuccessfully() {
        // Given
        Client client = createTestClient();
        
        ProjectRequest request = ProjectRequest.builder()
            .name("Integration Test Project")
            .code("ITP001")
            .clientId(client.getId())
            .startDate(LocalDate.now().plusDays(1))
            .endDate(LocalDate.now().plusDays(30))
            .budget(new BigDecimal("50000.00"))
            .build();
        
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(authToken);
        HttpEntity<ProjectRequest> httpEntity = new HttpEntity<>(request, headers);
        
        // When
        ResponseEntity<ProjectResponse> response = restTemplate.exchange(
            "/api/projects",
            HttpMethod.POST,
            httpEntity,
            ProjectResponse.class
        );
        
        // Then
        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("Integration Test Project", response.getBody().getName());
        
        // Verify in database
        Optional<Project> savedProject = projectRepository.findById(response.getBody().getId());
        assertTrue(savedProject.isPresent());
        assertEquals("ITP001", savedProject.get().getCode());
    }
    
    @Test
    void shouldReturnValidationErrorForInvalidRequest() {
        // Given
        ProjectRequest request = ProjectRequest.builder()
            .name("") // Invalid: empty name
            .build();
        
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(authToken);
        HttpEntity<ProjectRequest> httpEntity = new HttpEntity<>(request, headers);
        
        // When
        ResponseEntity<ErrorResponse> response = restTemplate.exchange(
            "/api/projects",
            HttpMethod.POST,
            httpEntity,
            ErrorResponse.class
        );
        
        // Then
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().getMessage().contains("name"));
    }
}
```

#### 3.3 Frontend Testing

**Component Tests (React Testing Library)**:
```jsx
// ✅ Test behavior, not implementation
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProjectForm } from './ProjectForm';

describe('ProjectForm', () => {
  const mockOnSubmit = jest.fn();
  
  beforeEach(() => {
    mockOnSubmit.mockClear();
  });
  
  it('should render form fields', () => {
    render(<ProjectForm onSubmit={mockOnSubmit} />);
    
    expect(screen.getByLabelText(/project name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/budget/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/start date/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument();
  });
  
  it('should show validation errors on submit with empty fields', async () => {
    render(<ProjectForm onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole('button', { name: /save/i });
    fireEvent.click(submitButton);
    
    await waitFor(() => {
      expect(screen.getByText(/name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/budget is required/i)).toBeInTheDocument();
    });
    
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });
  
  it('should submit form with valid data', async () => {
    const user = userEvent.setup();
    render(<ProjectForm onSubmit={mockOnSubmit} />);
    
    // Fill form
    await user.type(screen.getByLabelText(/project name/i), 'Test Project');
    await user.type(screen.getByLabelText(/budget/i), '100000');
    await user.type(screen.getByLabelText(/start date/i), '2026-04-01');
    
    // Submit
    const submitButton = screen.getByRole('button', { name: /save/i });
    await user.click(submitButton);
    
    // Assert
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith({
        name: 'Test Project',
        budget: '100000',
        startDate: '2026-04-01'
      });
    });
  });
  
  it('should disable submit button while submitting', async () => {
    const user = userEvent.setup();
    mockOnSubmit.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 1000)));
    
    render(<ProjectForm onSubmit={mockOnSubmit} />);
    
    await user.type(screen.getByLabelText(/project name/i), 'Test');
    await user.type(screen.getByLabelText(/budget/i), '1000');
    
    const submitButton = screen.getByRole('button', { name: /save/i });
    await user.click(submitButton);
    
    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/saving/i)).toBeInTheDocument();
  });
});
```

**Hook Tests**:
```jsx
// ✅ Test custom hooks
import { renderHook, act, waitFor } from '@testing-library/react';
import { useResource } from './useResource';

describe('useResource', () => {
  it('should fetch data successfully', async () => {
    const mockData = { id: 1, name: 'Test' };
    const mockFn = jest.fn().mockResolvedValue(mockData);
    
    const { result } = renderHook(() => useResource(mockFn));
    
    // Initially loading
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toBeNull();
    
    // After fetch
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(mockFn).toHaveBeenCalledTimes(1);
  });
  
  it('should handle errors', async () => {
    const mockError = new Error('Fetch failed');
    const mockFn = jest.fn().mockRejectedValue(mockError);
    
    const { result } = renderHook(() => useResource(mockFn));
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    expect(result.current.data).toBeNull();
    expect(result.current.error).toEqual(mockError);
  });
  
  it('should refetch when dependencies change', async () => {
    const mockFn = jest.fn().mockResolvedValue({ id: 1 });
    const { result, rerender } = renderHook(
      ({ id }) => useResource(() => mockFn(id), [id]),
      { initialProps: { id: 1 } }
    );
    
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    
    expect(mockFn).toHaveBeenCalledWith(1);
    
    // Change dependency
    rerender({ id: 2 });
    
    await waitFor(() => {
      expect(mockFn).toHaveBeenCalledWith(2);
    });
    
    expect(mockFn).toHaveBeenCalledTimes(2);
  });
});
```

---

## Code Quality Checklist

### ✅ Before Committing Code

**General**:
- [ ] No console.log or System.out.println (use proper logging)
- [ ] No commented-out code (delete it, git remembers)
- [ ] No TODO comments without ticket reference
- [ ] All variables have meaningful names
- [ ] Functions are small (< 50 lines)
- [ ] No magic numbers (use named constants)
- [ ] Error handling implemented
- [ ] Tests written and passing

**Frontend**:
- [ ] No inline styles (use CSS/styled-components)
- [ ] Props validated (PropTypes or TypeScript)
- [ ] Components memoized where appropriate
- [ ] No unnecessary re-renders verified
- [ ] Accessibility attributes added (aria-label, alt, etc.)
- [ ] Loading states handled
- [ ] Error states handled
- [ ] Mobile responsive

**Backend**:
- [ ] All inputs validated
- [ ] SQL injection prevented (parameterized queries)
- [ ] Transactions used appropriately
- [ ] Tenant isolation verified
- [ ] Exceptions handled properly
- [ ] Logging added for important operations
- [ ] No N+1 queries
- [ ] Indexes defined for query performance

**Security**:
- [ ] No hardcoded credentials
- [ ] Sensitive data encrypted
- [ ] Authorization checks implemented
- [ ] Input sanitized
- [ ] Output escaped
- [ ] HTTPS enforced
- [ ] Rate limiting in place

---

## Performance Optimization Checklist

### Frontend Performance

- [ ] Code splitting implemented
- [ ] Lazy loading for routes and heavy components
- [ ] Images optimized (WebP, lazy loading)
- [ ] Bundle size analyzed and minimized
- [ ] Unnecessary re-renders eliminated
- [ ] Virtual scrolling for large lists (1000+ items)
- [ ] Debouncing/throttling for frequent events
- [ ] Service worker for caching (PWA)

### Backend Performance

- [ ] Database queries optimized (EXPLAIN ANALYZE)
- [ ] Indexes created for frequently queried columns
- [ ] N+1 queries eliminated (JOIN FETCH)
- [ ] Caching implemented (Redis)
- [ ] Connection pooling configured
- [ ] Batch operations for bulk inserts/updates
- [ ] Async processing for heavy operations
- [ ] Database connection pool tuned

---

## Documentation Standards

### Code Comments

```java
// ✅ Good comments (explain WHY)
// We use soft delete because audit requirements mandate
// keeping records for 7 years even after deletion
project.setDeleted(true);

// ✅ Document complex business logic
/**
 * Calculate prorated salary based on attendance.
 * Formula: (daily_rate * days_present) + overtime_pay - deductions
 * 
 * Note: Overtime is calculated at 1.5x rate for hours beyond 8/day
 * and 2x rate for weekends/holidays.
 */
public BigDecimal calculateSalary(Worker worker, int daysPresent) {
    // Implementation
}

// ❌ Bad comments (state the obvious)
// Set name to the name from request
project.setName(request.getName());
```

### API Documentation

```java
// ✅ OpenAPI/Swagger documentation
@Operation(
    summary = "Create new project",
    description = "Creates a new project with the given details. Requires PROJECT_CREATE capability.",
    responses = {
        @ApiResponse(
            responseCode = "201",
            description = "Project created successfully",
            content = @Content(schema = @Schema(implementation = ProjectResponse.class))
        ),
        @ApiResponse(
            responseCode = "400",
            description = "Invalid request data",
            content = @Content(schema = @Schema(implementation = ErrorResponse.class))
        ),
        @ApiResponse(
            responseCode = "403",
            description = "Insufficient permissions"
        )
    }
)
@PostMapping
public ResponseEntity<ProjectResponse> createProject(@Valid @RequestBody ProjectRequest request) {
    // Implementation
}
```

---

## Success Metrics

Code quality should achieve:
- ✅ **Test Coverage**: > 80%
- ✅ **Code Review**: All code reviewed by peer
- ✅ **Build Time**: < 5 minutes
- ✅ **API Response Time**: p95 < 500ms
- ✅ **Frontend Load Time**: < 3 seconds
- ✅ **Zero Critical Security Issues**: SonarQube/Snyk clean
- ✅ **Technical Debt Ratio**: < 5%
- ✅ **Code Duplication**: < 3%

---

## Example Prompts

- "Write a world-class React component for a data table with pagination, sorting, and filtering"
- "Create a production-grade Spring Boot service for user management following Google coding standards"
- "Implement authentication flow (frontend + backend) at Meta engineering level"
- "Design and implement a caching strategy for high-traffic API endpoints"
- "Write comprehensive tests for this service following TDD principles"

---

**Remember**:
> "Code is like humor. When you have to explain it, it's bad." - Cory House
>
> "Any fool can write code that a computer can understand. Good programmers write code that humans can understand." - Martin Fowler

---

**Last Updated**: March 8, 2026  
**Skill Version**: 1.0  
**Standards**: Google/Meta Engineering Excellence
