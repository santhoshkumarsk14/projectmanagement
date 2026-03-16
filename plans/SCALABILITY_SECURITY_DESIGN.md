# Scalability Strategy and Security Considerations

## Multi-Tenant Construction ERP System

### Document Overview

This document provides a comprehensive scalability strategy and security design for the multi-tenant Construction ERP system, addressing the requirement to scale from **10,000 to 1,000,000 users** (100x growth). The design builds upon all previous architectural documents and provides actionable implementation patterns.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Scalability Architecture](#2-scalability-architecture)
3. [Database Scaling Strategy](#3-database-scaling-strategy)
4. [Caching Strategy](#4-caching-strategy)
5. [Async Processing Architecture](#5-async-processing-architecture)
6. [Performance Optimization](#6-performance-optimization)
7. [Security Implementation Guide](#7-security-implementation-guide)
8. [Thread Safety Patterns](#8-thread-safety-patterns)
9. [Implementation Roadmap](#9-implementation-roadmap)

---

## 1. Executive Summary

### 1.1 Scalability Targets

| Metric | Current | Target | Growth Factor |
|--------|---------|--------|---------------|
| Users | 10,000 | 1,000,000 | 100x |
| Concurrent Connections | 1,000 | 50,000 | 50x |
| Requests per Second | 100 | 5,000 | 50x |
| Data Volume (DB) | 10 GB | 500 GB | 50x |
| API Response Time | < 500ms | < 200ms | 2.5x faster |

### 1.2 Key Architectural Decisions

```mermaid
flowchart TB
    subgraph "Current State (10K Users)"
        A1[Single MySQL Instance]
        A2[Single Redis]
        A3[Monolithic App]
    end
    
    subgraph "Target State (1M Users)"
        B1[MySQL Cluster + Read Replicas]
        B2[Redis Cluster]
        B3[Kubernetes Auto-scaling]
        B4[Message Queue]
        B5[CDN]
    end
    
    A1 -->|Evolve| B1
    A2 -->|Evolve| B2
    A3 -->|Evolve| B3
    A3 -->|Add| B4
    A3 -->|Add| B5
```

---

## 2. Scalability Architecture

### 2.1 High-Level Scalability Diagram

```mermaid
flowchart TB
    subgraph "Client Layer"
        Web[Web Application]
        Mobile[Mobile App]
        API[Third-party API]
    end
    
    subgraph "Edge Layer"
        CDN[CDN / CloudFlare]
        LB[Load Balancer NGINX]
        WAF[WAF Security]
        Rate[Rate Limiter]
    end
    
    subgraph "API Gateway Layer"
        Gateway[Spring Cloud Gateway]
        Auth[Auth Service]
    end
    
    subgraph "Application Layer"
        subgraph "Kubernetes Cluster"
            App1[App Pod 1]
            App2[App Pod 2]
            App3[App Pod N]
        end
    end
    
    subgraph "Cache Layer"
        Redis1[Redis Primary]
        Redis2[Redis Replica 1]
        Redis3[Redis Replica 2]
    end
    
    subgraph "Data Layer"
        MySQL1[(MySQL Primary)]
        MySQL2[(MySQL Replica 1)]
        MySQL3[(MySQL Replica 2)]
    end
    
    subgraph "Async Processing"
        Kafka[Apache Kafka]
        Worker1[Worker 1]
        Worker2[Worker 2]
        Worker3[Worker N]
    end
    
    Web --> CDN
    Mobile --> CDN
    API --> CDN
    CDN --> LB
    LB --> WAF
    WAF --> Rate
    Rate --> Gateway
    Gateway --> Auth
    Auth --> App1
    Auth --> App2
    Auth --> App3
    
    App1 --> Redis1
    App2 --> Redis2
    App3 --> Redis3
    
    App1 --> MySQL1
    App2 --> MySQL2
    App3 --> MySQL3
    
    App1 --> Kafka
    App2 --> Kafka
    App3 --> Kafka
    Kafka --> Worker1
    Kafka --> Worker2
    Kafka --> Worker3
```

### 2.2 Horizontal Scaling Strategy

#### Stateless Application Design

All application instances must be stateless to enable horizontal scaling:

```java
// ✅ CORRECT: Stateless Service
@Service
@Slf4j
public class EmployeeService {
    
    private final EmployeeRepository employeeRepository;
    private final CacheService cacheService;
    
    // No instance state - all data from parameters/db/cache
    public EmployeeResponse getEmployee(UUID tenantId, UUID employeeId) {
        // Tenant context from JWT (thread-local)
        UUID currentTenantId = TenantContext.getCurrentTenant();
        
        // Check cache first
        String cacheKey = "employee:" + tenantId + ":" + employeeId;
        EmployeeResponse cached = cacheService.get(cacheKey);
        if (cached != null) {
            return cached;
        }
        
        // Query database
        Employee employee = employeeRepository.findById(employeeId)
            .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        
        // Verify tenant isolation
        if (!employee.getTenantId().equals(currentTenantId)) {
            throw new UnauthorizedException("Access denied");
        }
        
        // Cache result
        cacheService.set(cacheKey, employee, Duration.ofMinutes(30));
        
        return mapper.toResponse(employee);
    }
}
```

#### Session Management with JWT

```java
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {
    
    private final RedisTemplate<String, Object> redisTemplate;
    
    private static final Duration ACCESS_TOKEN_EXPIRY = Duration.ofMinutes(15);
    private static final Duration REFRESH_TOKEN_EXPIRY = Duration.ofDays(7);
    
    /**
     * Generate access token with minimal claims for performance
     */
    public String generateAccessToken(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId());
        claims.put("tenantId", user.getTenantId());
        claims.put("role", user.getRole().name());
        
        // Don't include permissions in token - fetch from cache instead
        // This keeps token small and allows permission changes without re-login
        
        return Jwts.builder()
            .claims(claims)
            .subject(user.getEmail())
            .issuedAt(new Date())
            .expiration(Date.from(Instant.now().plus(ACCESS_TOKEN_EXPIRY)))
            .signWith(getSigningKey(), Jwts.SIG.HS256)
            .compact();
    }
    
    /**
     * Generate refresh token with storage in Redis
     */
    public String generateRefreshToken(User user) {
        String token = UUID.randomUUID().toString();
        
        // Store in Redis for quick revocation
        String key = "refresh:" + token;
        Map<String, Object> data = new HashMap<>();
        data.put("userId", user.getId());
        data.put("tenantId", user.getTenantId());
        
        redisTemplate.opsForHash().putAll(key, data);
        redisTemplate.expire(key, REFRESH_TOKEN_EXPIRY);
        
        return token;
    }
    
    /**
     * Invalidate refresh token (logout)
     */
    public void invalidateRefreshToken(String refreshToken) {
        String key = "refresh:" + refreshToken;
        redisTemplate.delete(key);
    }
    
    /**
     * Check if refresh token is valid
     */
    public boolean isRefreshTokenValid(String refreshToken) {
        String key = "refresh:" + refreshToken;
        return Boolean.TRUE.equals(redisTemplate.hasKey(key));
    }
}
```

### 2.3 Load Balancing Strategy

```yaml
# nginx.conf - Kubernetes Ingress Configuration
upstream backend {
    least_conn;  # Route to server with fewest active connections
    
    server backend-1:8080 weight=3;
    server backend-2:8080 weight=3;
    server backend-3:8080 weight=3;
    server backend-4:8080 weight=2;
    server backend-5:8080 weight=2;
    
    keepalive 32;  # Keep connections alive
}

server {
    listen 443 ssl http2;
    
    # Health check endpoint
    location /health {
        proxy_pass http://backend;
        proxy_connect_timeout 5s;
        proxy_next_upstream error timeout http_502;
    }
    
    # API requests
    location /api/ {
        proxy_pass http://backend;
        
        # Timeouts
        proxy_connect_timeout 30s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
        
        # Headers
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Host $host;
        
        # Compression
        gzip on;
        gzip_types application/json text/plain application/javascript;
    }
}
```

---

## 3. Database Scaling Strategy

### 3.1 Read Replica Architecture

```mermaid
flowchart LR
    subgraph Write["Write Path"]
        App[Application]
    end
    
    subgraph Primary["MySQL Primary"]
        Master[(Master DB)]
    end
    
    subgraph Replicas["Read Replicas"]
        Replica1[(Replica 1)]
        Replica2[(Replica 2)]
        Replica3[(Replica 3)]
    end
    
    App -->|Write| Master
    App -->|Read| Replica1
    App -->|Read| Replica2
    App -->|Read| Replica3
    
    Master -->|Replication| Replica1
    Master -->|Replication| Replica2
    Master -->|Replication| Replica3
```

#### Connection Pooling Configuration

```java
@Configuration
public class DataSourceConfig {
    
    @Bean
    public DataSource dataSource() {
        HikariConfig config = new HikariConfig();
        
        // Primary datasource (writes)
        config.setJdbcUrl(primaryJdbcUrl);
        config.setUsername(username);
        config.setPassword(password);
        config.setPoolName("PrimaryPool");
        
        // Pool sizing for 1M users
        config.setMaximumPoolSize(50);  // Max connections per instance
        config.setMinimumIdle(10);       // Keep connections warm
        config.setIdleTimeout(300000);   // 5 minutes
        config.setConnectionTimeout(10000); // 10 seconds
        config.setMaxLifetime(1800000);  // 30 minutes
        config.setLeakDetectionThreshold(60000); // 1 minute
        
        // Performance optimizations
        config.addDataSourceProperty("cachePrepStmts", "true");
        config.addDataSourceProperty("prepStmtCacheSize", "250");
        config.addDataSourceProperty("prepStmtCacheSqlLimit", "2048");
        config.addDataSourceProperty("useServerPrepStmts", "true");
        
        return new HikariDataSource(config);
    }
    
    @Bean
    @Primary
    public DataSource routingDataSource(
            @Qualifier("primaryDataSource") DataSource primary,
            @Qualifier("replicaDataSources") List<DataSource> replicas) {
        
        RoutingDataSource routingDS = new RoutingDataSource();
        routingDS.setPrimaryDataSource(primary);
        routingDS.setReplicaDataSources(replicas);
        routingDS.setDefaultTargetDataSource(primary);
        
        return routingDS;
    }
}

/**
 * Routing DataSource for read/write splitting
 */
public class RoutingDataSource extends AbstractRoutingDataSource {
    
    private DataSource primaryDataSource;
    private List<DataSource> replicaDataSources;
    private int replicaIndex = 0;
    
    @Override
    protected Object determineCurrentLookupKey() {
        // Determine if this is a read or write operation
        if (isReadOnlyTransaction()) {
            // Round-robin across replicas
            return "replica" + (replicaIndex++ % replicaDataSources.size());
        }
        return "primary";
    }
    
    private boolean isReadOnlyTransaction() {
        // Check if current transaction is marked as read-only
        // Use TransactionSynchronizationManager or custom context
        return TransactionSynchronizationManager.isCurrentTransactionReadOnly();
    }
}
```

#### Read/Write Splitting Service Layer@Service
@RequiredArgsConstructor
@Slf

```java
4j
public class EmployeeReadWriteService {
    
    private final EmployeeRepository readRepository;
    private final EmployeeWriteRepository writeRepository;
    private final CacheService cacheService;
    
    /**
     * Read operations - use replica
     */
    @Transactional(readOnly = true)
    public List<Employee> findAllByTenant(UUID tenantId) {
        // This goes to replica
        return readRepository.findByTenantId(tenantId);
    }
    
    @Transactional(readOnly = true)
    public Optional<Employee> findById(UUID id) {
        // Try cache first
        String cacheKey = "employee:" + id;
        Employee cached = cacheService.get(cacheKey);
        if (cached != null) {
            return Optional.of(cached);
        }
        
        // Cache miss - query replica
        Optional<Employee> employee = readRepository.findById(id);
        employee.ifPresent(e -> cacheService.set(cacheKey, e, Duration.ofMinutes(30)));
        
        return employee;
    }
    
    /**
     * Write operations - use primary
     */
    @Transactional
    public Employee create(UUID tenantId, EmployeeRequest request) {
        // Write to primary
        Employee employee = Employee.builder()
            .tenantId(tenantId)
            .firstName(request.getFirstName())
            .lastName(request.getLastName())
            .email(request.getEmail())
            .build();
        
        Employee saved = writeRepository.save(employee);
        
        // Invalidate cache
        cacheService.delete("employee:" + saved.getId());
        
        return saved;
    }
    
    @Transactional
    public Employee update(UUID id, EmployeeRequest request) {
        // Write to primary
        Employee employee = writeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        
        Employee saved = writeRepository.save(employee);
        
        // Invalidate cache
        cacheService.delete("employee:" + saved.getId());
        
        return saved;
    }
}
```

### 3.2 Database Sharding Strategy

For 1M users, single-database write throughput will become a bottleneck. Consider sharding:

```java
/**
 * Sharding Strategy based on Tenant ID
 * 
 * Each tenant's data is stored in a dedicated database instance
 * This provides:
 * - Strong tenant isolation
 * - Independent scaling per tenant
 * - Better performance for large tenants
 */
@Component
public class TenantShardingStrategy {
    
    private final Map<UUID, DataSource> tenantDataSources = new ConcurrentHashMap<>();
    
    /**
     * Determine which database shard handles a tenant
     * 
     * Strategy: Consistent hashing based on tenant ID
     */
    public DataSource getDataSourceForTenant(UUID tenantId) {
        // Hash tenant ID to determine shard
        int shardIndex = Math.abs(tenantId.hashCode()) % getTotalShards();
        
        String shardKey = "shard_" + shardIndex;
        return tenantDataSources.computeIfAbsent(tenantId, k -> createDataSource(shardKey));
    }
    
    /**
     * For smaller tenants (< 1000 users), use shared database
     * For larger tenants, use dedicated shard
     */
    public boolean shouldUseDedicatedShard(UUID tenantId, int userCount) {
        return userCount > 1000;  // Threshold for dedicated shard
    }
}
```

### 3.3 Index Optimization

```sql
-- Composite indexes for common query patterns

-- Employee queries by tenant + status (most common)
CREATE INDEX idx_employee_tenant_status 
ON employees(tenant_id, status);

-- Employee queries by tenant + department
CREATE INDEX idx_employee_tenant_department 
ON employees(tenant_id, department);

-- Leave requests by tenant + status + date
CREATE INDEX idx_leave_tenant_status_date 
ON leave_requests(tenant_id, status, created_at);

-- Notification queries by user + is_read
CREATE INDEX idx_notification_user_read 
ON notifications(user_id, is_read);

-- Audit logs by tenant + entity + timestamp
CREATE INDEX idx_audit_tenant_entity_time 
ON audit_logs(tenant_id, entity_type, created_at DESC);

-- Partial index for active records only
CREATE INDEX idx_employee_active 
ON employees(tenant_id, department) 
WHERE is_deleted = FALSE;

-- Covering index for list views
CREATE INDEX idx_employee_list_cover 
ON employees(tenant_id, id, first_name, last_name, email, department, status) 
WHERE is_deleted = FALSE;
```

---

## 4. Caching Strategy

### 4.1 Multi-Level Caching Architecture

```mermaid
flowchart TB
    subgraph Request["Request"]
        API[API Request]
    end
    
    subgraph L1["L1 Cache (Local)"]
        Caffeine[Caffeine / ConcurrentHashMap]
    end
    
    subgraph L2["L2 Cache (Distributed)"]
        Redis1[Redis Cluster]
        Redis2[Redis Cluster]
        Redis3[Redis Cluster]
    end
    
    subgraph DB["Database"]
        MySQL[(MySQL)]
    end
    
    API -->|Check| Caffeine
    Caffeine -->|Miss| Redis1
    Redis1 -->|Miss| MySQL
    Redis1 -->|Populate| Redis2
    Redis2 -->|Populate| Caffeine
    
    style Caffeine fill:#e1f5fe
    style Redis1 fill:#fff3e0
    style MySQL fill:#e8f5e9
```

### 4.2 L1 Cache (Local) Implementation

```java
@Configuration
public class L1CacheConfig {
    
    @Bean
    public CacheManager cacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        
        // Cache specifications
        Map<String, Caffeine<Object, Object>> caches = new HashMap<>();
        
        // User permissions - very frequent access, short TTL
        caches.put("permissions", Caffeine.newBuilder()
            .maximumSize(10_000)
            .expireAfterWrite(5, TimeUnit.MINUTES)
            .recordStats());
        
        // Employee list - frequent, medium TTL
        caches.put("employees", Caffeine.newBuilder()
            .maximumSize(5_000)
            .expireAfterWrite(10, TimeUnit.MINUTES)
            .recordStats());
        
        // Configuration - rare updates, long TTL
        caches.put("config", Caffeine.newBuilder()
            .maximumSize(1_000)
            .expireAfterWrite(1, TimeUnit.HOURS)
            .recordStats());
        
        // Leave types - rare updates, long TTL
        caches.put("leaveTypes", Caffeine.newBuilder()
            .maximumSize(100)
            .expireAfterWrite(24, TimeUnit.HOURS)
            .recordStats());
        
        cacheManager.setCaches(caches.values());
        
        return cacheManager;
    }
}

/**
 * Service using L1 + L2 caching
 */
@Service
@Slf4j
public class CachingEmployeeService {
    
    @Cacheable(value = "employees", key = "#tenantId + ':' + #employeeId")
    public EmployeeResponse getEmployee(UUID tenantId, UUID employeeId) {
        log.debug("Cache miss - fetching from database");
        return fetchFromDatabase(tenantId, employeeId);
    }
    
    /**
     * Invalidate cache on update
     */
    @CacheEvict(value = "employees", key = "#tenantId + ':' + #employeeId")
    public EmployeeResponse updateEmployee(UUID tenantId, UUID employeeId, EmployeeRequest request) {
        // Update database
        Employee employee = updateInDatabase(tenantId, employeeId, request);
        
        // Redis cache will be invalidated by @CacheEvict
        // Or manually invalidate distributed cache
        redisCacheService.invalidate("employee:" + tenantId + ":" + employeeId);
        
        return mapper.toResponse(employee);
    }
}
```

### 4.3 L2 Cache (Distributed) Implementation

```java
@Configuration
public class RedisConfig {
    
    @Bean
    public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(connectionFactory);
        
        // JSON serialization
        Jackson2JsonRedisSerializer<Object> serializer = new Jackson2JsonRedisSerializer<>(Object.class);
        ObjectMapper objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
        serializer.setObjectMapper(objectMapper);
        
        template.setKeySerializer(new StringRedisSerializer());
        template.setValueSerializer(serializer);
        template.setHashKeySerializer(new StringRedisSerializer());
        template.setHashValueSerializer(serializer);
        
        template.afterPropertiesSet();
        return template;
    }
    
    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        RedisCacheConfiguration config = RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofMinutes(30))
            .serializeKeysWith(RedisSerializationContext.SerializationPair.fromSerializer(new StringRedisSerializer()))
            .serializeValuesWith(RedisSerializationContext.SerializationPair.fromSerializer(new Jackson2JsonRedisSerializer<>(Object.class)))
            .disableCachingNullValues();
        
        Map<String, RedisCacheConfiguration> cacheConfigs = new HashMap<>();
        
        // Employee cache - 30 minutes
        cacheConfigs.put("employee", config.entryTtl(Duration.ofMinutes(30)));
        
        // Permission cache - 5 minutes
        cacheConfigs.put("permissions", config.entryTtl(Duration.ofMinutes(5)));
        
        // Configuration cache - 1 hour
        cacheConfigs.put("config", config.entryTtl(Duration.ofHours(1)));
        
        return RedisCacheManager.builder(connectionFactory)
            .cacheDefaults(config)
            .withInitialCacheConfigurations(cacheConfigs)
            .transactionAware()
            .build();
    }
}

/**
 * Distributed Cache Service
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class DistributedCacheService {
    
    private final RedisTemplate<String, Object> redisTemplate;
    
    private static final String EMPLOYEE_KEY = "erp:employee:";
    private static final String PERMISSION_KEY = "erp:permission:";
    private static final String CONFIG_KEY = "erp:config:";
    
    /**
     * Get with cache-aside pattern
     */
    public <T> T getEmployee(UUID tenantId, UUID employeeId, Class<T> type) {
        String key = EMPLOYEE_KEY + tenantId + ":" + employeeId;
        
        try {
            Object cached = redisTemplate.opsForValue().get(key);
            if (cached != null) {
                log.debug("Redis cache hit for {}", key);
                return type.cast(cached);
            }
        } catch (Exception e) {
            log.warn("Redis get failed, falling back to DB", e);
        }
        
        return null;
    }
    
    /**
     * Set with TTL
     */
    public <T> void setEmployee(UUID tenantId, UUID employeeId, T value, Duration ttl) {
        String key = EMPLOYEE_KEY + tenantId + ":" + employeeId;
        
        try {
            redisTemplate.opsForValue().set(key, value, ttl);
            log.debug("Cached in Redis: {}", key);
        } catch (Exception e) {
            log.warn("Redis set failed", e);
        }
    }
    
    /**
     * Invalidate with pattern
     */
    public void invalidateEmployee(UUID tenantId, UUID employeeId) {
        String key = EMPLOYEE_KEY + tenantId + ":" + employeeId;
        redisTemplate.delete(key);
    }
    
    /**
     * Invalidate all employees for a tenant (tenant deleted)
     */
    public void invalidateTenantEmployees(UUID tenantId) {
        String pattern = EMPLOYEE_KEY + tenantId + ":*";
        Set<String> keys = redisTemplate.keys(pattern);
        if (!keys.isEmpty()) {
            redisTemplate.delete(keys);
            log.info("Invalidated {} employee cache entries for tenant {}", keys.size(), tenantId);
        }
    }
}
```

### 4.4 Cache Invalidation Patterns

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class CacheInvalidationService {
    
    private final DistributedCacheService cacheService;
    private final RedisMessageListenerContainer listenerContainer;
    
    /**
     * Write-through cache: Update cache on write
     */
    @Transactional
    public Employee updateWithCache(UUID tenantId, UUID employeeId, EmployeeRequest request) {
        // Update database
        Employee employee = updateInDatabase(tenantId, employeeId, request);
        
        // Update L1 cache (local)
        LocalCacheService.evict("employees", tenantId + ":" + employeeId);
        
        // Update L2 cache (distributed)
        cacheService.setEmployee(tenantId, employeeId, employee, Duration.ofMinutes(30));
        
        return employee;
    }
    
    /**
     * Event-driven cache invalidation
     */
    @Async
    @EventListener
    public void handleEmployeeUpdated(EmployeeUpdatedEvent event) {
        // Invalidate all cached versions
        cacheService.invalidateEmployee(event.getTenantId(), event.getEmployeeId());
        
        // If employee's manager changed, invalidate manager's cache too
        if (event.getOldManagerId() != null) {
            cacheService.invalidateEmployee(event.getTenantId(), event.getOldManagerId());
        }
        if (event.getNewManagerId() != null) {
            cacheService.invalidateEmployee(event.getTenantId(), event.getNewManagerId());
        }
    }
    
    /**
     * Scheduled cache warming after application startup
     */
    @Scheduled(fixedDelay = 3600000) // Every hour
    public void warmCriticalCaches() {
        log.info("Starting cache warming...");
        
        // Warm leave types
        warmLeaveTypeCache();
        
        // Warm system permissions
        warmPermissionCache();
        
        // Warm configuration
        warmConfigurationCache();
        
        log.info("Cache warming completed");
    }
}
```

---

## 5. Async Processing Architecture

### 5.1 Message Queue Architecture

```mermaid
flowchart TB
    subgraph Producers["Event Producers"]
        Leave[Leave Service]
        Billing[Billing Service]
        Notification[Notification Service]
    end
    
    subgraph Kafka["Apache Kafka"]
        Topic1[leave-events]
        Topic2[billing-events]
        Topic3[notification-events]
    end
    
    subgraph Consumers["Event Consumers"]
        Worker1[Leave Worker]
        Worker2[Billing Worker]
        Worker3[Email Worker]
        Worker4[Audit Worker]
    end
    
    Leave -->|Publish| Topic1
    Billing -->|Publish| Topic2
    Notification -->|Publish| Topic3
    
    Topic1 --> Worker1
    Topic1 --> Worker4
    Topic2 --> Worker2
    Topic3 --> Worker3
```

### 5.2 Kafka Configuration

```java
@Configuration
@RequiredArgsConstructor
public class KafkaConfig {
    
    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;
    
    @Bean
    public ProducerFactory<String, DomainEvent> producerFactory() {
        Map<String, Object> configProps = new HashMap<>();
        configProps.put(ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        configProps.put(ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class);
        configProps.put(ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, JsonSerializer.class);
        
        // Performance settings
        configProps.put(ProducerConfig.BATCH_SIZE_CONFIG, 16384);
        configProps.put(ProducerConfig.LINGER_MS_CONFIG, 5);
        configProps.put(ProducerConfig.BUFFER_MEMORY_CONFIG, 33554432);
        configProps.put(ProducerConfig.COMPRESSION_TYPE_CONFIG, "lz4");
        
        return new DefaultKafkaProducerFactory<>(configProps);
    }
    
    @Bean
    public KafkaTemplate<String, DomainEvent> kafkaTemplate() {
        return new KafkaTemplate<>(producerFactory());
    }
    
    @Bean
    public ConsumerFactory<String, DomainEvent> consumerFactory() {
        Map<String, Object> props = new HashMap<>();
        props.put(ConsumerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrapServers);
        props.put(ConsumerConfig.GROUP_ID_CONFIG, "erp-consumer-group");
        props.put(ConsumerConfig.KEY_DESERIALIZER_CLASS_CONFIG, StringDeserializer.class);
        props.put(ConsumerConfig.VALUE_DESERIALIZER_CLASS_CONFIG, JsonDeserializer.class);
        props.put(JsonDeserializer.TRUSTED_PACKAGES, "com.construction.erp.common.event.*");
        props.put(ConsumerConfig.AUTO_OFFSET_RESET_CONFIG, "earliest");
        props.put(ConsumerConfig.ENABLE_AUTO_COMMIT_CONFIG, false);
        
        return new DefaultKafkaConsumerFactory<>(props);
    }
    
    @Bean
    public KafkaListenerContainerFactory<ConcurrentMessageListenerContainer<String, DomainEvent>> 
            kafkaListenerContainerFactory() {
        ConcurrentKafkaListenerContainerFactory<String, DomainEvent> factory =
            new ConcurrentKafkaListenerContainerFactory<>();
        factory.setConsumerFactory(consumerFactory());
        factory.setConcurrency(3);
        factory.getContainerProperties().setPollTimeout(3000);
        return factory;
    }
}
```

### 5.3 Event Publishing

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class EventPublishingService {
    
    private final KafkaTemplate<String, DomainEvent> kafkaTemplate;
    
    private static final String LEAVE_EVENTS_TOPIC = "leave-events";
    private static final String BILLING_EVENTS_TOPIC = "billing-events";
    private static final String AUDIT_EVENTS_TOPIC = "audit-events";
    
    /**
     * Publish leave request event
     */
    public void publishLeaveRequestCreated(LeaveRequest request) {
        LeaveRequestCreatedEvent event = LeaveRequestCreatedEvent.builder()
            .eventId(UUID.randomUUID())
            .tenantId(request.getTenantId())
            .employeeId(request.getEmployeeId())
            .leaveRequestId(request.getId())
            .leaveType(request.getLeaveType())
            .startDate(request.getStartDate())
            .endDate(request.getEndDate())
            .days(request.getDays())
            .urgent(request.isUrgent())
            .build();
        
        kafkaTemplate.send(LEAVE_EVENTS_TOPIC, request.getTenantId().toString(), event)
            .whenComplete((result, ex) -> {
                if (ex != null) {
                    log.error("Failed to publish leave request event", ex);
                } else {
                    log.debug("Published leave request event: {}", event.getEventId());
                }
            });
    }
    
    /**
     * Publish audit event
     */
    public void publishAuditEvent(AuditEvent event) {
        kafkaTemplate.send(AUDIT_EVENTS_TOPIC, event.getTenantId().toString(), event)
            .whenComplete((result, ex) -> {
                if (ex != null) {
                    log.error("Failed to publish audit event", ex);
                }
            });
    }
}
```

### 5.4 Event Consumption

```java
@Component
@RequiredArgsConstructor
@Slf4j
public class LeaveEventConsumer {
    
    private final NotificationService notificationService;
    private final LeaveBalanceService leaveBalanceService;
    
    @KafkaListener(topics = "leave-events", groupId = "erp-notification-group")
    public void handleLeaveEvent(
            @Payload DomainEvent event,
            @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
            @Header(KafkaHeaders.OFFSET) long offset) {
        
        log.debug("Received leave event: {} from partition {} offset {}", 
            event.getEventId(), partition, offset);
        
        try {
            if (event instanceof LeaveRequestCreatedEvent) {
                handleLeaveRequestCreated((LeaveRequestCreatedEvent) event);
            } else if (event instanceof LeaveRequestApprovedEvent) {
                handleLeaveRequestApproved((LeaveRequestApprovedEvent) event);
            }
            
        } catch (Exception e) {
            log.error("Error processing leave event: {}", event.getEventId(), e);
            // Don't rethrow - log and continue to avoid blocking
        }
    }
    
    private void handleLeaveRequestCreated(LeaveRequestCreatedEvent event) {
        // Notify manager
        notificationService.notifyManager(
            event.getTenantId(),
            event.getEmployeeId(),
            "New Leave Request",
            String.format("Leave request for %d days from %s to %s",
                event.getDays(), event.getStartDate(), event.getEndDate())
        );
        
        // If urgent, notify HR as well
        if (event.isUrgent()) {
            notificationService.notifyByRole(
                event.getTenantId(),
                UserRole.HR_MANAGER,
                "Urgent Leave Request",
                "An urgent leave request requires immediate attention"
            );
        }
    }
    
    private void handleLeaveRequestApproved(LeaveRequestApprovedEvent event) {
        // Update leave balance
        leaveBalanceService.updateBalanceOnApproval(event.getLeaveRequestId());
        
        // Notify employee
        notificationService.notifyUser(
            event.getEmployeeId(),
            "Leave Approved",
            "Your leave request has been approved"
        );
    }
}
```

### 5.5 Background Job Processing

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class BackgroundJobService {
    
    private final LeaveRequestRepository leaveRequestRepository;
    private final NotificationService notificationService;
    
    /**
     * Daily job to send leave reminders
     */
    @Scheduled(cron = "0 0 8 * * *") // 8 AM daily
    public void sendLeaveReminders() {
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        
        List<LeaveRequest> upcomingLeaves = leaveRequestRepository
            .findByStartDateAndStatus(tomorrow, LeaveRequest.RequestStatus.APPROVED);
        
        for (LeaveRequest leave : upcomingLeaves) {
            notificationService.notifyUser(
                leave.getEmployee().getUserId(),
                "Leave Tomorrow",
                String.format("Your leave starts tomorrow (%s)", tomorrow)
            );
        }
        
        log.info("Sent {} leave reminders", upcomingLeaves.size());
    }
    
    /**
     * Weekly job to expire pending leave requests
     */
    @Scheduled(cron = "0 0 * * *") // Every hour
    public void expirePendingLeaveRequests() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        
        List<LeaveRequest> expiredLeaves = leaveRequestRepository
            .findByEndDateBeforeAndStatus(yesterday, LeaveRequest.RequestStatus.PENDING);
        
        for (LeaveRequest leave : expiredLeaves) {
            leave.setStatus(LeaveRequest.RequestStatus.EXPIRED);
            leaveRequestRepository.save(leave);
        }
        
        log.info("Expired {} pending leave requests", expiredLeaves.size());
    }
    
    /**
     * Monthly job to allocate leave balances
     */
    @Scheduled(cron = "0 0 1 1 * ?") // First day of month at 1 AM
    public void allocateMonthlyLeaveBalances() {
        int currentYear = LocalDate.now().getYear();
        
        List<Organization> activeOrgs = organizationRepository
            .findBySubscriptionStatus("ACTIVE");
        
        for (Organization org : activeOrgs) {
            leaveBalanceService.allocateAnnualBalance(org.getId(), currentYear);
        }
        
        log.info("Allocated leave balances for {} organizations", activeOrgs.size());
    }
}
```

---

## 6. Performance Optimization

### 6.1 N+1 Query Prevention

```java
@Repository
@RequiredArgsConstructor
public class EmployeeRepository {
    
    private final EntityManager entityManager;
    
    /**
     * Fetch employee with all relationships in single query
     */
    @Query("""
        SELECT e FROM Employee e
        LEFT JOIN FETCH e.manager
        LEFT JOIN FETCH e.department
        WHERE e.tenantId = :tenantId
        """)
    List<Employee> findAllWithRelationships(UUID tenantId);
    
    /**
     * Batch fetch for list operations
     */
    @Query("""
        SELECT e FROM Employee e
        LEFT JOIN FETCH e.manager m
        LEFT JOIN FETCH m.user
        WHERE e.tenantId = :tenantId
        AND e.id IN :ids
        """)
    List<Employee> findByIdsWithManager(UUID tenantId, List<UUID> ids);
    
    /**
     * Use entity graph for complex fetches
     */
    @EntityGraph(attributePaths = {"manager", "department", "user"})
    Optional<Employee> findWithGraphById(UUID id);
}

/**
 * DTO projection for efficient list responses
 */
public interface EmployeeListView {
    UUID getId();
    String getFirstName();
    String getLastName();
    String getEmail();
    String getDepartment();
    String getPosition();
}

@Repository
public interface EmployeeRepositoryProjection {
    
    @Query("""
        SELECT e.id as id, e.firstName as firstName, e.lastName as lastName,
               e.email as email, e.department as department, e.position as position
        FROM Employee e
        WHERE e.tenantId = :tenantId
        """)
    Page<EmployeeListView> findAllProjected(UUID tenantId, Pageable pageable);
}
```

### 6.2 Pagination Strategy

```java
@RestController
@RequestMapping("/api/v1/employees")
@RequiredArgsConstructor
public class EmployeeController {
    
    private final EmployeeService employeeService;
    
    /**
     * Optimized pagination endpoint
     */
    @GetMapping
    @PreAuthorize("hasPermission('EMPLOYEE_READ')")
    public ResponseEntity<Page<EmployeeResponse>> getEmployees(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDir) {
        
        // Validate and constrain pagination parameters
        size = Math.min(size, 100);  // Max 100 items per page
        
        Sort sort = sortDir.equalsIgnoreCase("asc") 
            ? Sort.by(sortBy).ascending() 
            : Sort.by(sortBy).descending();
        
        Pageable pageable = PageRequest.of(page, size, sort);
        
        UUID tenantId = TenantContext.getCurrentTenant();
        
        Page<EmployeeResponse> result = employeeService.findByTenantWithFilters(
            tenantId, department, status, pageable);
        
        return ResponseEntity.ok(result);
    }
}

@Service
@RequiredArgsConstructor
@Slf4j
public class EmployeeService {
    
    /**
     * Cursor-based pagination for better performance with large datasets
     */
    public List<EmployeeResponse> findByTenantWithCursor(
            UUID tenantId, String cursor, int limit) {
        
        // Use cursor (last ID) instead of offset for consistent performance
        if (cursor != null) {
            return employeeRepository.findByTenantIdAndIdGreaterThan(tenantId, UUID.fromString(cursor), limit);
        }
        
        return employeeRepository.findByTenantId(tenantId, PageRequest.of(0, limit));
    }
}
```

### 6.3 Query Optimization Checklist

```sql
-- 1. Always include tenant_id in WHERE clause
-- ❌ BAD
SELECT * FROM employees WHERE department = 'Engineering';

-- ✅ GOOD
SELECT * FROM employees WHERE tenant_id = 'uuid' AND department = 'Engineering';

-- 2. Use covering indexes for list queries
-- ❌ BAD - Full table scan
SELECT * FROM employees WHERE tenant_id = 'uuid' AND status = 'ACTIVE';

-- ✅ GOOD - Index covers all columns needed
CREATE INDEX idx_employee_tenant_status_cover 
ON employees(tenant_id, status, id, first_name, last_name, email, department);

-- 3. Avoid functions on indexed columns
-- ❌ BAD - Cannot use index
SELECT * FROM employees WHERE LOWER(email) = LOWER('test@example.com');

-- ✅ GOOD - Use exact match
SELECT * FROM employees WHERE tenant_id = 'uuid' AND email = 'test@example.com';

-- 4. Use EXISTS instead of IN for subqueries
-- ❌ BAD
SELECT * FROM users WHERE tenant_id = 'uuid' 
AND id IN (SELECT user_id FROM employee WHERE department = 'Engineering');

-- ✅ GOOD
SELECT u.* FROM users u 
WHERE u.tenant_id = 'uuid' 
AND EXISTS (SELECT 1 FROM employees e WHERE e.user_id = u.id AND e.department = 'Engineering');
```

---

## 7. Security Implementation Guide

### 7.1 Authentication & Authorization Architecture

```mermaid
sequenceDiagram
    participant User
    participant API as API Gateway
    participant Auth as Auth Service
    participant JWT as JWT Provider
    participant Redis as Redis
    
    User->>API: POST /api/auth/login
    API->>Auth: Validate credentials
    Auth->>Auth: Verify BCrypt password
    Auth->>JWT: Generate tokens
    JWT->>Redis: Store refresh token
    JWT-->>User: Access Token (15min) + Refresh Token
    
    User->>API: GET /api/employees (Bearer Token)
    API->>JWT: Validate access token
    JWT-->>API: Claims (userId, tenantId, role)
    API->>API: Check permissions
    API-->>User: Return data
```

### 7.2 JWT Token Implementation

```java
@Component
@RequiredArgsConstructor
public class JwtTokenProvider {
    
    private final RedisTemplate<String, Object> redisTemplate;
    
    @Value("${jwt.secret}")
    private String jwtSecret;
    
    private static final Duration ACCESS_TOKEN_EXPIRY = Duration.ofMinutes(15);
    private static final Duration REFRESH_TOKEN_EXPIRY = Duration.ofDays(7);
    
    /**
     * Generate access token with essential claims only
     */
    public String generateAccessToken(User user) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", user.getId().toString());
        claims.put("tenantId", user.getTenantId().toString());
        claims.put("role", user.getRole().name());
        
        // Add permissions to token to avoid DB lookup on each request
        // Permissions are cached, so this is fast
        Set<String> permissions = permissionService.getUserPermissions(user.getId());
        claims.put("permissions", permissions);
        
        Date now = new Date();
        Date expiry = Date.from(Instant.now().plus(ACCESS_TOKEN_EXPIRY));
        
        return Jwts.builder()
            .claims(claims)
            .subject(user.getEmail())
            .issuedAt(now)
            .expiration(expiry)
            .signWith(getSigningKey(), Jwts.SIG.HS256)
            .compact();
    }
    
    /**
     * Generate refresh token
     */
    public String generateRefreshToken(User user) {
        String token = UUID.randomUUID().toString();
        
        // Store in Redis with expiration
        String key = "refresh:" + token;
        Map<String, String> data = new HashMap<>();
        data.put("userId", user.getId().toString());
        data.put("tenantId", user.getTenantId().toString());
        
        redisTemplate.opsForHash().putAll(key, data);
        redisTemplate.expire(key, REFRESH_TOKEN_EXPIRY);
        
        return token;
    }
    
    /**
     * Validate access token
     */
    public boolean validateAccessToken(String token) {
        try {
            Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
    
    /**
     * Extract claims from token
     */
    public Claims extractClaims(String token) {
        return Jwts.parser()
            .verifyWith(getSigningKey())
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
    
    private Key getSigningKey() {
        byte[] keyBytes = jwtSecret.getBytes(StandardCharsets.UTF_8);
        return Keys.hmacShaKeyFor(keyBytes);
    }
}
```

### 7.3 Security Filter Chain

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {
    
    private final JwtAuthenticationFilter jwtAuthFilter;
    private final CustomUserDetailsService userDetailsService;
    private final RateLimitFilter rateLimitFilter;
    
    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())  // Stateless API
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Public endpoints
                .requestMatchers("/api/auth/login", "/api/auth/register", 
                    "/api/auth/refresh", "/api/health/**").permitAll()
                
                // Admin-only endpoints
                .requestMatchers("/api/admin/**").hasRole("ORG_ADMIN")
                
                // Authenticated endpoints
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class)
            .addFilterAfter(rateLimitFilter, JwtAuthenticationFilter.class)
            .userDetailsService(userDetailsService);
        
        return http.build();
    }
    
    @Bean
    public MethodSecurityExpressionHandler methodSecurityExpressionHandler() {
        DefaultMethodSecurityExpressionHandler handler = 
            new DefaultMethodSecurityExpressionHandler();
        handler.setPermissionEvaluator(new CustomPermissionEvaluator());
        return handler;
    }
}
```

### 7.4 Tenant Isolation Security

```java
/**
 * Tenant Context - Thread-Local storage for current tenant
 */
@Component
public class TenantContext {
    
    private static final ThreadLocal<UUID> currentTenant = new ThreadLocal<>();
    private static final ThreadLocal<UUID> currentUser = new ThreadLocal<>();
    
    public static void setCurrentTenant(UUID tenantId) {
        currentTenant.set(tenantId);
    }
    
    public static UUID getCurrentTenant() {
        return currentTenant.get();
    }
    
    public static void setCurrentUser(UUID userId) {
        currentUser.set(userId);
    }
    
    public static UUID getCurrentUser() {
        return currentUser.get();
    }
    
    public static void clear() {
        currentTenant.remove();
        currentUser.remove();
    }
}

/**
 * Tenant Filter - Set tenant context from JWT
 */
@Component
@RequiredArgsConstructor
public class TenantFilter extends OncePerRequestFilter {
    
    private final JwtTokenProvider jwtTokenProvider;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) 
            throws ServletException, IOException {
        
        try {
            String authHeader = request.getHeader("Authorization");
            
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                
                if (jwtTokenProvider.validateAccessToken(token)) {
                    Claims claims = jwtTokenProvider.extractClaims(token);
                    
                    UUID tenantId = UUID.fromString(claims.get("tenantId", String.class));
                    UUID userId = UUID.fromString(claims.get("userId", String.class));
                    
                    TenantContext.setCurrentTenant(tenantId);
                    TenantContext.setCurrentUser(userId);
                }
            }
            
            filterChain.doFilter(request, response);
            
        } finally {
            TenantContext.clear();
        }
    }
}
```

### 7.5 Input Validation & Sanitization

```java
@Configuration
public class ValidationConfig {
    
    @Bean
    public Validator validator() {
        return Validation.buildDefaultValidatorFactory().getValidator();
    }
    
    @Bean
    public MethodValidationPostProcessor methodValidationPostProcessor() {
        MethodValidationPostProcessor processor = new MethodValidationPostProcessor();
        processor.setValidator(validator());
        return processor;
    }
}

/**
 * Input sanitization utility
 */
@Component
@Slf4j
public class InputSanitizer {
    
    private static final HtmlSanitizer HTML_SANITIZER = HtmlPolicies()
        .allowElements("p", "br", "b", "i", "u", "em", "strong", "ul", "ol", "li")
        .toFactory();
    
    /**
     * Sanitize HTML input to prevent XSS
     */
    public String sanitizeHtml(String input) {
        if (input == null) return null;
        return HTML_SANITIZER.sanitize(input);
    }
    
    /**
     * Sanitize string input
     */
    public String sanitizeString(String input) {
        if (input == null) return null;
        
        return input
            .replaceAll("[<>\"'&]", "")  // Remove potentially dangerous characters
            .trim();
    }
    
    /**
     * Validate and sanitize email
     */
    public String sanitizeEmail(String email) {
        if (email == null) return null;
        
        // Normalize to lowercase and trim
        email = email.toLowerCase().trim();
        
        // Validate format
        if (!email.matches("^[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$")) {
            throw new IllegalArgumentException("Invalid email format");
        }
        
        return email;
    }
}

/**
 * Example DTO with validation
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeRequest {
    
    @NotBlank(message = "First name is required")
    @Size(min = 1, max = 100, message = "First name must be 1-100 characters")
    @Pattern(regexp = "^[a-zA-Z\\s'-]+$", message = "First name contains invalid characters")
    private String firstName;
    
    @NotBlank(message = "Last name is required")
    @Size(min = 1, max = 100, message = "Last name must be 1-100 characters")
    @Pattern(regexp = "^[a-zA-Z\\s'-]+$", message = "Last name contains invalid characters")
    private String lastName;
    
    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;
    
    @Size(max = 20, message = "Phone number too long")
    @Pattern(regexp = "^[+]?[0-9\\s()-]+$", message = "Invalid phone format")
    private String phone;
    
    // Apply sanitization on setters
    public void setFirstName(String firstName) {
        this.firstName = InputSanitizer.sanitizeString(firstName);
    }
}
```

### 7.6 Rate Limiting

```java
@Component
@RequiredArgsConstructor
@Slf4j
public class RateLimitFilter extends OncePerRequestFilter {
    
    private final RedisTemplate<String, Object> redisTemplate;
    
    private static final String RATE_LIMIT_PREFIX = "ratelimit:";
    private static final int MAX_REQUESTS_PER_MINUTE = 60;
    private static final int MAX_REQUESTS_PER_SECOND = 10;
    
    @Override
    protected void doFilterInternal(HttpServletRequest request, 
                                    HttpServletResponse response, 
                                    FilterChain filterChain) 
            throws ServletException, IOException {
        
        String clientId = getClientId(request);
        
        // Check per-second limit
        if (!checkRateLimit(clientId + ":second", MAX_REQUESTS_PER_SECOND, 1)) {
            response.setStatus(429);
            response.getWriter().write("{\"error\": \"Rate limit exceeded - try again later\"}");
            return;
        }
        
        // Check per-minute limit
        if (!checkRateLimit(clientId + ":minute", MAX_REQUESTS_PER_MINUTE, 60)) {
            response.setStatus(429);
            response.getWriter().write("{\"error\": \"Rate limit exceeded - try again later\"}");
            return;
        }
        
        filterChain.doFilter(request, response);
    }
    
    private boolean checkRateLimit(String key, int maxRequests, int windowSeconds) {
        String redisKey = RATE_LIMIT_PREFIX + key;
        
        try {
            Long count = redisTemplate.opsForValue().increment(redisKey);
            if (count != null && count == 1) {
                redisTemplate.expire(redisKey, windowSeconds, TimeUnit.SECONDS);
            }
            
            return count != null && count <= maxRequests;
        } catch (Exception e) {
            log.warn("Rate limiting check failed, allowing request", e);
            return true;  // Fail open - allow request if Redis fails
        }
    }
    
    private String getClientId(HttpServletRequest request) {
        // Try to get from JWT
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null) {
            // Extract user ID from token
            try {
                // Parse JWT without validation for rate limiting
                String token = authHeader.substring(7);
                Claims claims = Jwts.parser()
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
                return claims.get("userId", String.class);
            } catch (Exception e) {
                // Fall back to IP
            }
        }
        
        // Fall back to IP address
        String ip = request.getHeader("X-Forwarded-For");
        return ip != null ? ip.split(",")[0].trim() : request.getRemoteAddr();
    }
}
```

### 7.7 Audit Logging

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {
    
    private final AuditRepository auditRepository;
    private final KafkaTemplate<String, AuditEvent> kafkaTemplate;
    
    /**
     * Log audit event synchronously for critical operations
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void logAudit(AuditActionType action, String entityType, UUID entityId,
                         UUID userId, UUID tenantId, Map<String, Object> changes) {
        
        AuditLog audit = AuditLog.builder()
            .tenantId(tenantId)
            .userId(userId)
            .action(action)
            .entityType(entityType)
            .entityId(entityId)
            .changes(new HashMap<>(changes))
            .ipAddress(TenantContext.getCurrentRequestIp())
            .userAgent(TenantContext.getCurrentRequestUserAgent())
            .build();
        
        auditRepository.save(audit);
        
        // Also publish to Kafka for real-time processing
        kafkaTemplate.send("audit-events", tenantId.toString(), 
            AuditEvent.fromAuditLog(audit));
    }
    
    /**
     * Async audit for non-critical operations
     */
    @Async
    @EventListener
    public void handleEntityChanged(EntityChangedEvent event) {
        if (isAuditRequired(event.getEntityType())) {
            logAudit(
                mapEventType(event.getEventType()),
                event.getEntityType(),
                event.getEntityId(),
                event.getUserId(),
                event.getTenantId(),
                event.getChanges()
            );
        }
    }
}
```

---

## 8. Thread Safety Patterns

### 8.1 Optimistic Locking

```java
@Entity
@Table(name = "leave_requests")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaveRequest extends BaseEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Version  // Optimistic locking - prevents concurrent modification
    private Long version;
    
    @Enumerated(EnumType.STRING)
    private RequestStatus status;
    
    private Integer currentApprovalLevel;
    private Integer maxApprovalLevel;
    
    // ... other fields
}

/**
 * Service handling concurrent leave approval
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class OptimisticLockingLeaveService {
    
    private final LeaveRequestRepository leaveRequestRepository;
    
    /**
     * Approve with optimistic locking
     * If version mismatch, retry or throw exception
     */
    @Transactional
    public LeaveRequest approve(UUID leaveId, UUID approverId, String comments) {
        // First attempt - will throw OptimisticLockException if stale
        try {
            return doApproval(leaveId, approverId, comments);
        } catch (OptimisticLockException e) {
            // Retry once with fresh data
            log.warn("Optimistic lock conflict for leave {}, retrying", leaveId);
            return doApprovalWithRetry(leaveId, approverId, comments);
        }
    }
    
    private LeaveRequest doApproval(UUID leaveId, UUID approverId, String comments) {
        LeaveRequest leave = leaveRequestRepository.findById(leaveId)
            .orElseThrow(() -> new ResourceNotFoundException("Leave not found"));
        
        // Verify status hasn't changed (version check happens at DB level)
        if (leave.getStatus() != RequestStatus.PENDING) {
            throw new BusinessException("Leave request status has changed");
        }
        
        leave.setStatus(RequestStatus.APPROVED);
        leave.setApprovedBy(approverId);
        leave.setApprovedDate(LocalDate.now());
        
        return leaveRequestRepository.save(leave);  // Version check happens here
    }
}
```

### 8.2 Pessimistic Locking

```java
@Repository
public interface LeaveRequestRepository {
    
    /**
     * Pessimistic lock for financial transactions
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM LeaveRequest l WHERE l.id = :id")
    Optional<LeaveRequest> findByIdWithLock(UUID id);
    
    /**
     * Pessimistic lock for approval workflow
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT l FROM LeaveRequest l WHERE l.id = :id AND l.status = :status")
    Optional<LeaveRequest> findByIdWithLockForUpdate(UUID id, RequestStatus status);
}

@Service
@RequiredArgsConstructor
@Slf4j
public class PessimisticLockingService {
    
    private final LeaveRequestRepository leaveRequestRepository;
    
    /**
     * Approve with pessimistic lock - ensures exclusive access
     */
    @Transactional
    public LeaveRequest approveWithPessimisticLock(UUID leaveId, UUID approverId) {
        // Acquire pessimistic lock - blocks other transactions
        LeaveRequest leave = leaveRequestRepository
            .findByIdWithLockForUpdate(leaveId, RequestStatus.PENDING)
            .orElseThrow(() -> new BusinessException(
                "Leave request not found or already processed"));
        
        // Now safe to modify - no other transaction can modify this row
        leave.setStatus(RequestStatus.APPROVED);
        leave.setApprovedBy(approverId);
        leave.setApprovedDate(LocalDate.now());
        
        return leaveRequestRepository.save(leave);
    }
}
```

### 8.3 Transaction Isolation Levels

```java
/**
 * Configure transaction isolation levels per method requirements
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionIsolationService {
    
    /**
     * READ_COMMITTED - Default for most operations
     * Prevents dirty reads, allows non-repeatable reads
     */
    @Transactional(readOnly = true, isolation = Isolation.READ_COMMITTED)
    public List<Employee> getEmployees(UUID tenantId) {
        return employeeRepository.findByTenantId(tenantId);
    }
    
    /**
     * REPEATABLE_READ - For balance calculations
     * Prevents non-repeatable reads within transaction
     */
    @Transactional(isolation = Isolation.REPEATABLE_READ)
    public LeaveBalance calculateBalance(UUID employeeId, UUID leaveTypeId, int year) {
        LeaveBalance balance = balanceRepository
            .findByEmployeeIdAndLeaveTypeIdAndYear(employeeId, leaveTypeId, year)
            .orElse(LeaveBalance.builder()
                .allocatedDays(BigDecimal.ZERO)
                .usedDays(BigDecimal.ZERO)
                .remainingDays(BigDecimal.ZERO)
                .build());
        
        // Within this transaction, the balance won't change
        // even if other transactions modify it
        return balance;
    }
    
    /**
     * SERIALIZABLE - For critical financial operations
     * Highest isolation - prevents phantom reads
     */
    @Transactional(isolation = Isolation.SERIALIZABLE)
    public void processPayroll(UUID tenantId, int month) {
        // Serialize all payroll processing for tenant
        // Ensures no concurrent modifications
    }
}
```

### 8.4 Deadlock Prevention

```java
@Service
@RequiredArgsConstructor
@Slf4j
public class DeadlockPreventionService {
    
    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository balanceRepository;
    
    /**
     * Always access tables in consistent order to prevent deadlocks
     * Rule: Always access leave_requests before leave_balances
     */
    @Transactional
    public void approveLeaveWithBalanceUpdate(UUID leaveId, UUID approverId) {
        // Step 1: Lock leave request (always first)
        LeaveRequest leave = leaveRequestRepository
            .findByIdWithLockForUpdate(leaveId, RequestStatus.PENDING)
            .orElseThrow(() -> new BusinessException("Leave not found"));
        
        // Step 2: Lock balance (always second - consistent order)
        LeaveBalance balance = balanceRepository
            .findByEmployeeIdAndLeaveTypeIdAndYear(
                leave.getEmployeeId(),
                leave.getLeaveTypeId(),
                leave.getStartDate().getYear())
            .orElseThrow(() -> new BusinessException("No leave balance"));
        
        // Step 3: Perform operations
        leave.setStatus(RequestStatus.APPROVED);
        
        BigDecimal newUsed = balance.getUsedDays().add(BigDecimal.valueOf(leave.getDays()));
        balance.setUsedDays(newUsed);
        
        leaveRequestRepository.save(leave);
        balanceRepository.save(balance);
        
        // Step 4: Commit releases locks in reverse order
    }
    
    /**
     * Set deadlock timeout for MySQL
     * Enables quick failure instead of long waits
     */
    @Query(value = "SET SESSION innodb_lock_wait_timeout = 5", nativeQuery = true)
    @Modifying
    void setLockWaitTimeout();
}
```

---

## 9. Implementation Roadmap

### Phase 1: Foundation (Months 1-2)

| Task | Description | Priority |
|------|-------------|----------|
| Configure HikariCP connection pooling | Optimize DB connection settings | Critical |
| Implement Redis caching | L1 + L2 cache setup | Critical |
| Add JWT token optimization | Include permissions in token | High |
| Configure rate limiting | Per-user rate limits | High |
| Add input validation | Bean Validation + sanitization | High |

### Phase 2: Database Scaling (Months 2-3)

| Task | Description | Priority |
|------|-------------|----------|
| Implement read/write splitting | Route reads to replicas | Critical |
| Add database indexes | Optimize common queries | Critical |
| Configure Redis cluster | High availability | High |
| Implement query optimizations | Fix N+1 queries | High |

### Phase 3: Async Processing (Months 3-4)

| Task | Description | Priority |
|------|-------------|----------|
| Set up Kafka cluster | Event streaming | Critical |
| Migrate to async events | Decouple services | Critical |
| Implement background jobs | Scheduled tasks | Medium |
| Add audit logging | Compliance | Medium |

### Phase 4: Production Hardening (Months 4-5)

| Task | Description | Priority |
|------|-------------|----------|
| Configure auto-scaling | Kubernetes HPA | Critical |
| Set up monitoring | Prometheus + Grafana | Critical |
| Configure CDN | Static asset delivery | High |
| Implement API versioning | Backward compatibility | High |

### Phase 5: Advanced Scaling (Months 5-6)

| Task | Description | Priority |
|------|-------------|----------|
| Database sharding | For 1M+ users | Optional |
| Multi-region deployment | Geographic distribution | Optional |
| Advanced caching patterns | Write-behind, cache-aside | Optional |

---

## Appendix A: Performance Benchmarks

### Target Metrics

| Operation | Target Latency | Throughput |
|-----------|----------------|------------|
| API Health Check | < 10ms | 10,000 req/s |
| Employee List (paginated) | < 100ms | 1,000 req/s |
| Leave Request Submission | < 200ms | 500 req/s |
| Authentication | < 50ms | 2,000 req/s |
| Cache Hit | < 5ms | 50,000 req/s |

### Load Testing Scenarios

```yaml
# k6 load test configuration
scenarios:
  # Steady state - 1000 concurrent users
  steady_state:
    executor: constant-vus
    vus: 1000
    duration: 10m
    
  # Spike test - 5000 users over 30 seconds
  spike_test:
    executor: ramping-vus
    startVUs: 0
    stages:
      - duration: 30s target: 5000
      - duration: 1m target: 5000
      - duration: 30s target: 0
      
  # Stress test - find breaking point
  stress_test:
    executor: ramp-up-per-minute-vus
    stages:
      - duration: 2m target: 1000
      - duration: 2m target: 5000
      - duration: 2m target: 10000
      - duration: 2m target: 50000
```

---

## Appendix B: Security Checklist

### Authentication
- [ ] JWT tokens with short expiration (15 min)
- [ ] Refresh tokens stored in Redis with 7-day expiry
- [ ] Token blacklisting on logout
- [ ] Password requirements enforced (12+ chars, complexity)
- [ ] Account lockout after 5 failed attempts

### Authorization
- [ ] Role-based access control (RBAC) implemented
- [ ] Permission-based checks on all endpoints
- [ ] Tenant isolation verified
- [ ] Method-level security with @PreAuthorize

### Data Protection
- [ ] TLS 1.3 for all connections
- [ ] Encryption at rest for sensitive data
- [ ] Input sanitization for XSS prevention
- [ ] Parameterized queries (JPA) for SQL injection prevention
- [ ] CSRF tokens (if stateful endpoints added)

### API Security
- [ ] Rate limiting per user (60 req/min)
- [ ] API versioning strategy defined
- [ ] Request size limits configured
- [ ] Response headers hardened

### Monitoring
- [ ] Failed login attempts logged
- [ ] Audit trail for all data changes
- [ ] Anomaly detection configured
- [ ] Alerting on security events

---

## Summary

This scalability and security design provides a comprehensive roadmap for scaling the Construction ERP from 10,000 to 1,000,000 users while maintaining security compliance and performance requirements. The key focus areas are:

1. **Horizontal Scaling**: Stateless application design with Kubernetes auto-scaling
2. **Database Scaling**: Read replicas with intelligent routing, optimized indexing
3. **Caching**: Multi-level caching (L1 Caffeine + L2 Redis) with proper invalidation
4. **Async Processing**: Event-driven architecture with Apache Kafka
5. **Security**: JWT-based authentication, tenant isolation, input validation, rate limiting
6. **Thread Safety**: Optimistic/pessimistic locking, appropriate transaction isolation levels

The implementation follows a phased approach, prioritizing foundational improvements before advanced scaling strategies.
