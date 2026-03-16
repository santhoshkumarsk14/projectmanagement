---
name: Constructions
description: Analyze complete codebase architecture and generate comprehensive documentation with real, working code patterns. NO mocks, placeholders, or dummy code - only production-ready implementations.
metadata:
  type: architecture-documentation
  version: 1.0
  tags: [architecture, documentation, analysis, production-code]
---

# Architecture Documentation & Analysis Skill

## Purpose

This skill guides you through analyzing a complete codebase to create comprehensive architectural documentation that includes:
- Real implementation patterns (no placeholders)
- Role-based access control (RBAC) mapping
- Feature-to-role mapping with actual implementations
- Database schema with real relationships
- API endpoints with working examples
- Production-ready code patterns

## When to Use This Skill

Use this skill when you need to:
- Document an existing codebase comprehensively
- Understand role-based features and their implementations
- Map capabilities to actual code implementations
- Create architectural reference documentation
- Analyze multi-tenant systems
- Extract real working patterns from production code

## Workflow

### Phase 1: Backend Architecture Analysis

1. **Explore Package Structure**
   - List all Java/backend packages
   - Identify controllers, services, repositories
   - Map domain boundaries
   - Find entity relationships

   ```bash
   # Checklist:
   □ Main application class identified
   □ Package structure documented
   □ All controllers listed
   □ All services identified
   □ Repository layer mapped
   □ Entity relationships understood
   ```

2. **Analyze Entity Models**
   - Read all entity classes
   - Document field types and constraints
   - Map relationships (@OneToMany, @ManyToMany, etc.)
   - Identify tenant isolation strategy
   - Find audit fields

   ```bash
   # Checklist:
   □ All entities documented
   □ Relationships mapped
   □ Tenant isolation verified
   □ Audit fields identified
   □ Soft delete strategy documented
   ```

3. **Extract Technology Stack**
   - Read pom.xml / build.gradle
   - Document all dependencies
   - Note versions
   - Identify frameworks/libraries

   ```bash
   # Checklist:
   □ Framework versions documented
   □ All dependencies listed
   □ Database type identified
   □ Cache layer identified
   □ Security framework documented
   ```

### Phase 2: Frontend Architecture Analysis

1. **Map Component Structure**
   - List all pages/components
   - Identify routing structure
   - Document state management
   - Find API service layer

   ```bash
   # Checklist:
   □ All pages listed
   □ Component hierarchy mapped
   □ Routing structure documented
   □ State management identified
   □ API services documented
   ```

2. **Analyze Role Configuration**
   - Find role config files
   - Map capabilities to navigation
   - Document route protection
   - Identify permission checks

   ```bash
   # Checklist:
   □ Role configuration documented
   □ Capability-based navigation mapped
   □ Protected routes identified
   □ Permission checks documented
   ```

### Phase 3: RBAC Implementation Analysis

1. **Extract Role Definitions**
   - Find UserRole enum/definitions
   - Document all roles
   - Map role hierarchy
   - Identify capabilities

   ```bash
   # Checklist:
   □ All roles documented with descriptions
   □ Role hierarchy mapped
   □ Capabilities per role listed
   □ Role scope identified (platform/tenant)
   ```

2. **Map Capabilities**
   - Find Capability enum/definitions
   - Document all capabilities
   - Group by resource/domain
   - Map to actual endpoints

   ```bash
   # Checklist:
   □ All capabilities listed
   □ Capability grouping documented
   □ Capability-to-endpoint mapping complete
   □ Authorization checks verified
   ```

3. **Create Role-Capability Matrix**
   - Build matrix of role × capability
   - Verify against actual code
   - Document special cases
   - Note inherited permissions

### Phase 4: Feature-to-Role Mapping

1. **Extract Features by Domain**
   - List all functional areas
   - Document CRUD operations
   - Identify workflow features
   - Map approval flows

2. **Map Features to Roles**
   - For each feature, identify which roles can access
   - Document read vs write permissions
   - Note conditional access rules
   - Verify against controller annotations

3. **Create Feature Matrix**
   - Build comprehensive feature × role matrix
   - Use actual capability checks from code
   - Document edge cases
   - Add implementation notes

### Phase 5: Database Schema Documentation

1. **Extract Table Definitions**
   - Read entity classes
   - Document all fields with types
   - Note constraints and defaults
   - Identify indexes

2. **Map Relationships**
   - Document foreign keys
   - Map @OneToMany, @ManyToOne relationships
   - Identify junction tables
   - Create ER diagrams

3. **Document Tenant Isolation**
   - Verify tenant_id columns
   - Document filtering strategy
   - Note cross-tenant protection
   - Verify soft delete implementation

### Phase 6: API Endpoint Documentation

1. **Extract All Endpoints**
   - Scan all @RestController classes
   - List all @RequestMapping paths
   - Document HTTP methods
   - Note request/response DTOs

2. **Map Capabilities to Endpoints**
   - Find @RequireCapability annotations
   - Document required permissions
   - Note optional parameters
   - Verify authorization checks

3. **Create Endpoint Reference**
   - Group by domain/module
   - Document parameters
   - Show example requests/responses (REAL, not mock)
   - Note error responses

### Phase 7: Comprehensive Documentation

1. **Create Architecture Document**
   - System overview with real tech stack
   - Role definitions with actual implementations
   - Feature matrix with working code references
   - Database schema with real relationships
   - API endpoints with actual examples
   - Security implementation details

2. **Add Implementation Details**
   - Code patterns used (with real examples)
   - Design patterns identified
   - Multi-tenancy implementation
   - Authentication/authorization flow
   - Event-driven architecture (if present)

3. **Include Deployment Information**
   - Development setup (real commands)
   - Production deployment (actual Docker/config)
   - Environment variables (real examples)
   - Monitoring setup (if present)

## Quality Criteria

Before considering the documentation complete, verify:

### ✅ Completeness
- [ ] All roles documented with real capabilities
- [ ] All features mapped to roles with code references
- [ ] All database tables documented with real fields
- [ ] All API endpoints listed with actual implementations
- [ ] Technology stack fully documented

### ✅ Accuracy
- [ ] All code examples are from actual codebase (no placeholders)
- [ ] Capability checks verified against real annotations
- [ ] Database relationships match actual entity code
- [ ] API endpoints match actual controller mappings
- [ ] Role permissions verified in RoleCapabilityService

### ✅ Production-Ready
- [ ] No TODO, FIXME, or placeholder code
- [ ] All examples are working implementations
- [ ] Security considerations documented
- [ ] Multi-tenancy verified
- [ ] No mock/dummy data

### ✅ Usability
- [ ] Clear table of contents
- [ ] Diagrams for complex relationships
- [ ] Code examples are readable
- [ ] Endpoints grouped logically
- [ ] Quick reference sections included

## Output Format

The final documentation should include:

1. **Executive Summary** - System overview, users, principles
2. **System Architecture** - Layers, components, diagrams
3. **Technology Stack** - Complete with versions
4. **RBAC System** - All roles with real capabilities
5. **Features by Role** - Complete matrix with implementations
6. **Backend Architecture** - Package structure, patterns, real code
7. **Frontend Architecture** - Components, routing, state
8. **Database Schema** - All tables with real fields and relationships
9. **API Endpoints** - Complete reference with actual examples
10. **Security** - Authentication, authorization, multi-tenancy
11. **Deployment** - Real setup instructions, no placeholders

## Anti-Patterns to Avoid

### ❌ Never Do This:
- Use placeholder/mock code examples
- Document features that don't exist
- Create theoretical capability mappings
- Use "TODO" or "Coming Soon" sections
- Include dummy data or fake examples
- Document APIs without verifying implementation
- Map roles without checking actual code
- Create feature matrices without code verification

### ✅ Always Do This:
- Extract code from actual implementation
- Verify every capability against real annotations
- Cross-reference database schema with entity code
- Test API endpoints exist in controllers
- Use real configuration examples
- Include actual environment setup
- Reference specific files and line numbers when helpful
- Show real data flow through the system

## Example Prompts

Use this skill with prompts like:

- "Analyze this codebase and create comprehensive architecture documentation"
- "Document all roles and their actual implemented features"
- "Map the RBAC system with real capability checks"
- "Create a complete API reference from the actual controllers"
- "Document the database schema with real relationships"
- "Extract all features and map to roles with code references"

## Success Metrics

A successful documentation includes:
- ✅ 100% of roles documented with real capabilities
- ✅ Complete feature matrix based on actual code
- ✅ All API endpoints from real controllers
- ✅ Database schema matching actual entities
- ✅ Zero placeholder/mock/dummy code
- ✅ Verifiable code references throughout
- ✅ Production-ready examples only

## Integration with Development Workflow

This skill integrates with:
- **Code Review**: Use to verify architectural decisions
- **Onboarding**: New developers understand system quickly
- **Refactoring**: Identify patterns and dependencies
- **Feature Planning**: See what roles can do what
- **Security Audit**: Verify RBAC implementation
- **API Documentation**: Auto-generate from real endpoints

## Related Skills

Consider creating these related skills:
- `feature-implementation.md` - Implement new features following existing patterns
- `rbac-extension.md` - Add new roles or capabilities
- `api-design.md` - Design new APIs following existing conventions
- `database-migration.md` - Add tables following schema patterns
- `security-audit.md` - Verify security implementation

## Notes

- Always verify code against actual implementation
- Use grep/search to find real examples
- Cross-reference multiple sources (entity, controller, service)
- Document what IS, not what SHOULD BE
- Update regularly as code evolves
- Use diagrams for complex relationships
- Keep examples concise but complete
- Reference specific files/classes when helpful

---

**Last Updated**: March 8, 2026  
**Skill Version**: 1.0  
**Applies To**: Spring Boot, React, Multi-tenant SaaS applications
