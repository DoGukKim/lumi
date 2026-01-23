---
name: code-refactoring
description: Master code refactoring techniques with AI-assisted analysis, security reviews, and production reliability practices. Use when reviewing code quality, refactoring legacy systems, or ensuring production readiness.
---

# Code Refactoring & Review

Master code review and refactoring techniques using modern AI-powered tools, static analysis, and production-grade quality assurance practices.

## When to Use This Skill

- Conducting code reviews for pull requests
- Refactoring legacy code for maintainability
- Security vulnerability detection and remediation
- Performance optimization and scalability improvements
- Production reliability and deployment readiness assessment
- Technical debt identification and reduction
- Code quality improvement and standards enforcement

## Core Capabilities

### AI-Powered Code Analysis

- Integration with modern AI review tools (Trag, Bito, Codiga, GitHub Copilot)
- Natural language pattern definition for custom review rules
- Context-aware code analysis using LLMs and machine learning
- Automated pull request analysis and comment generation
- Real-time feedback integration with CLI tools and IDEs

### Static Analysis Tools

- SonarQube, CodeQL, and Semgrep for comprehensive code scanning
- Security-focused analysis with Snyk, Bandit, and OWASP tools
- Performance analysis with profilers and complexity analyzers
- Dependency vulnerability scanning with npm audit, pip-audit
- License compliance checking and open source risk assessment
- Code quality metrics with cyclomatic complexity analysis

### Security Code Review

- OWASP Top 10 vulnerability detection and prevention
- Input validation and sanitization review
- Authentication and authorization implementation analysis
- Cryptographic implementation and key management review
- SQL injection, XSS, and CSRF prevention verification
- Secrets and credential management assessment
- API security patterns and rate limiting implementation

### Performance & Scalability Analysis

- Database query optimization and N+1 problem detection
- Memory leak and resource management analysis
- Caching strategy implementation review
- Asynchronous programming pattern verification
- Load testing integration and performance benchmark review
- Connection pooling and resource limit configuration

### Code Quality & Maintainability

- Clean Code principles and SOLID pattern adherence
- Design pattern implementation and architectural consistency
- Code duplication detection and refactoring opportunities
- Naming convention and code style compliance
- Technical debt identification and remediation planning
- Code complexity reduction and simplification techniques

## Refactoring Patterns

### Pattern 1: Extract Method

```typescript
// Before: Long function with multiple responsibilities
function processOrder(order: Order) {
  // Validation logic
  if (!order.items || order.items.length === 0) {
    throw new Error('Order must have items');
  }

  // Calculate total
  let total = 0;
  for (const item of order.items) {
    total += item.price * item.quantity;
  }

  // Apply discount
  if (order.customer.isVIP) {
    total *= 0.9;
  }

  // Save order
  database.save(order);

  return total;
}

// After: Extracted to focused methods
function processOrder(order: Order) {
  validateOrder(order);
  const total = calculateTotal(order);
  saveOrder(order);
  return total;
}

function validateOrder(order: Order) {
  if (!order.items || order.items.length === 0) {
    throw new Error('Order must have items');
  }
}

function calculateTotal(order: Order): number {
  const subtotal = order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return applyDiscount(subtotal, order.customer);
}

function applyDiscount(amount: number, customer: Customer): number {
  return customer.isVIP ? amount * 0.9 : amount;
}

function saveOrder(order: Order) {
  database.save(order);
}
```

### Pattern 2: Replace Conditional with Polymorphism

```typescript
// Before: Complex conditional logic
class PaymentProcessor {
  process(payment: Payment, type: string) {
    if (type === 'credit_card') {
      // Credit card processing logic
      validateCard(payment.cardNumber);
      chargeCreditCard(payment.amount);
    } else if (type === 'paypal') {
      // PayPal processing logic
      validatePayPalAccount(payment.email);
      chargePayPal(payment.amount);
    } else if (type === 'crypto') {
      // Crypto processing logic
      validateWallet(payment.wallet);
      chargeCrypto(payment.amount);
    }
  }
}

// After: Polymorphic strategy pattern
interface PaymentStrategy {
  process(payment: Payment): Promise<void>;
}

class CreditCardPayment implements PaymentStrategy {
  async process(payment: Payment) {
    await this.validateCard(payment.cardNumber);
    await this.charge(payment.amount);
  }

  private async validateCard(cardNumber: string) {
    /* ... */
  }
  private async charge(amount: number) {
    /* ... */
  }
}

class PayPalPayment implements PaymentStrategy {
  async process(payment: Payment) {
    await this.validateAccount(payment.email);
    await this.charge(payment.amount);
  }

  private async validateAccount(email: string) {
    /* ... */
  }
  private async charge(amount: number) {
    /* ... */
  }
}

class CryptoPayment implements PaymentStrategy {
  async process(payment: Payment) {
    await this.validateWallet(payment.wallet);
    await this.charge(payment.amount);
  }

  private async validateWallet(wallet: string) {
    /* ... */
  }
  private async charge(amount: number) {
    /* ... */
  }
}

class PaymentProcessor {
  private strategies: Map<string, PaymentStrategy> = new Map([
    ['credit_card', new CreditCardPayment()],
    ['paypal', new PayPalPayment()],
    ['crypto', new CryptoPayment()],
  ]);

  async process(payment: Payment, type: string) {
    const strategy = this.strategies.get(type);
    if (!strategy) {
      throw new Error(`Unsupported payment type: ${type}`);
    }
    await strategy.process(payment);
  }
}
```

### Pattern 3: Introduce Parameter Object

```typescript
// Before: Long parameter list
function createUser(
  firstName: string,
  lastName: string,
  email: string,
  phone: string,
  address: string,
  city: string,
  country: string,
  postalCode: string,
) {
  // Implementation
}

// After: Parameter object
interface UserInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: Address;
}

interface Address {
  street: string;
  city: string;
  country: string;
  postalCode: string;
}

function createUser(userInfo: UserInfo) {
  // Implementation
}
```

## Code Review Checklist

### Security

- [ ] Input validation and sanitization implemented
- [ ] Authentication and authorization properly enforced
- [ ] Sensitive data encrypted at rest and in transit
- [ ] No hardcoded secrets or credentials
- [ ] SQL injection prevention measures in place
- [ ] XSS and CSRF protection implemented
- [ ] Error messages don't leak sensitive information

### Performance

- [ ] Database queries optimized (no N+1 problems)
- [ ] Appropriate caching strategy implemented
- [ ] API calls batched where possible
- [ ] Memory leaks prevented
- [ ] Resource cleanup properly handled
- [ ] Asynchronous operations used appropriately

### Code Quality

- [ ] Functions are small and focused
- [ ] Names are clear and descriptive
- [ ] Code is DRY (Don't Repeat Yourself)
- [ ] SOLID principles followed
- [ ] Proper error handling implemented
- [ ] Adequate test coverage
- [ ] Documentation updated

### Maintainability

- [ ] Code is easy to understand
- [ ] Dependencies are minimal and justified
- [ ] Configuration is externalized
- [ ] Logging is appropriate and consistent
- [ ] Technical debt is documented
- [ ] Migration path planned for breaking changes

## Best Practices

1. **Start Small**: Refactor incrementally, not all at once
2. **Test First**: Ensure tests pass before and after refactoring
3. **One Change at a Time**: Each refactoring should have a single purpose
4. **Use Version Control**: Commit frequently during refactoring
5. **Measure Impact**: Profile performance before and after changes
6. **Get Feedback**: Have refactored code reviewed by peers
7. **Document Why**: Explain the reasoning behind major refactorings
8. **Automated Tools**: Use linters and formatters to catch basic issues

## Common Code Smells

- **Long Method**: Functions that do too much
- **Large Class**: Classes with too many responsibilities
- **Long Parameter List**: Functions with many parameters
- **Duplicated Code**: Copy-pasted logic across codebase
- **Dead Code**: Unused variables, functions, or imports
- **Magic Numbers**: Hardcoded values without explanation
- **Nested Conditionals**: Deep if/else chains
- **God Object**: Class that knows or does too much

## Tools & Resources

- **Static Analysis**: ESLint, Pylint, RuboCop, SonarQube
- **Security Scanning**: Snyk, Bandit, Brakeman, OWASP ZAP
- **Refactoring IDEs**: VS Code, IntelliJ IDEA, PyCharm
- **Code Review**: GitHub, GitLab, Gerrit, Phabricator
- **Performance**: Chrome DevTools, Python profiler, JProfiler

## Resources

- [Refactoring Guru](https://refactoring.guru/)
- [Clean Code by Robert C. Martin](https://www.oreilly.com/library/view/clean-code-a/9780136083238/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [SonarQube Rules](https://rules.sonarsource.com/)
