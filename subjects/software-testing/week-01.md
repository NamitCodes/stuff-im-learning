---
layout: page
title: "Software Testing - Week 1"
subject: software-testing
week: 1
status: draft
---

# Software Testing - Week 1: Motivation, SDLC, Terminology, JUnit

Sources: motivation, SDLC, testing-terminologies 1 and 2, JUnit automation slides, Week 1 graded assignment.
End Term relevance: *pending the End Term papers* (see [PYQs](pyq.md)). Quiz 1 patterns are summarised there.

## Likely exam questions
- Fault vs error vs failure (definitions, and the order they occur in).
- Verification vs validation.
- Order of testing levels, and which level a scenario needs (unit vs integration vs system).
- Black-box vs white-box; which test types belong to which.
- Testing maturity levels 0-4 (match the statement to the level).
- Controllability vs observability.
- Reading a code snippet and finding the condition that reaches a statement.
- JUnit: fixture annotations, suite syntax, which assertion passes, which test exposes a bug.

## 1. Why test
- Software failures cost lives and money. The slides' examples:
  - **Ariane 5** (June 1996): exploded 36 s after launch. A 64-bit float to 16-bit integer conversion raised an exception, and the backup software failed for the same reason.
  - **Therac-25**: six patients died from radiation overdose. Cause: a race condition from a wrong sequence of commands in the control software.
  - **Intel Pentium bug**: about $475 million lost. Wrong floating-point division, e.g. 3145727 x 4195835 / 3145727 gave 4195579, not 4195835.
- More than 50% of development effort goes to testing and QA.
- **Cost of late testing** (CMU SEI chart): a fault costs far more the later it is found. The unit cost is highest post-deployment.
- **Facts**
  - Testing can find errors but cannot show software is correct.
  - Reviews, inspections and audits cannot replace testing.
  - Testing cannot be fully automated.
- **Myth**: "my code is correct so it needs no testing" is wrong.
- Agile: developers unit test their own code, and testing happens in every phase.

## 2. SDLC
SDLC = the process for designing, developing, testing and maintaining software. The standard is ISO/IEC 12207.

| Phase | What happens | Work products |
|---|---|---|
| 1. Planning and requirements | Identify needs, feasibility study, define and analyse requirements | Requirements docs, project plan |
| 2. Design and architecture | Modules, internals, connections, hardware, database | Design and architecture docs or models |
| 3. Development | Code from low-level design, unit testing, debugging | Code, documentation, test cases |
| 4. Testing | Test, report defects, fix, retest until requirements are met | Test cases, test documentation |
| 5. Maintenance | New features and fixes after deployment, with regression testing | Updated product |

- **Traceability matrix**: links the artifacts of each phase to the artifacts of the other phases. The slides call it key to effective testing.
- **Models**: waterfall, V-model, spiral, incremental, RAD, agile.
- **V-model**: focuses on verification and validation. Each development phase maps directly to a testing phase:
  - Requirements to Acceptance test
  - System design to System test
  - Architecture design to Integration test
  - Module design to Unit test
- **Agile**: the most widely used model. All SDLC steps repeat in incremental iterations (2-3 months in the slide's picture), with heavy customer interaction and fast response to changing requirements.

## 3. Terminology
**Verification vs validation** (IEEE-STD-610)

| | Definition |
|---|---|
| Validation | Evaluating software at the end of development to check it meets its requirements / intended use |
| Verification | Determining whether the products of a phase fulfil the requirements set at the start of that phase |

The course treats testing as mainly **verification**.

**Fault, error, failure**
- **Fault**: a static defect in the software (missing or wrong code).
- **Error**: an incorrect internal state that results from a fault.
- **Failure**: external, incorrect behaviour against the requirements, seen when the software runs.
- Chain: fault, then (when executed) error, then (when it reaches the output) failure.
- The course uses fault, failure, error, bug and defect interchangeably.
- History: Edison used "bug"/"fault". Ada Lovelace used "error".

**Test case**
- Inputs plus expected outputs, and also a test id, traceability details, etc.
- Actual output equals expected output means passed. Otherwise it failed, which indicates an error.

**Test case in detail** (needed for automation)
- **Prefix values**: inputs that put the software into the right state to receive the test values.
- **Postfix values**: inputs sent after the test values. There are two kinds:
  - **Verification values**: show the results of the test.
  - **Exit values**: terminate the program or return it to a stable state.
- **Test case ready for execution**: test values + prefix + postfix + expected results.
- **Executable test script**: a test case in a form that runs automatically and produces a report.

**Testing levels** (by SDLC phase), in order:
1. **Unit**: done by the developer while coding.
2. **Integration**: components put together (software, or software and hardware).
3. **System**: full system on its target platform.
4. **Acceptance**: done by the end customer to check committed requirements.
5. **Beta**: done by end users on a beta version, after release.

**Other types**
- **Functional**: meets specified functionality.
- **Stress**: behaviour under peak or unfavourable conditions.
- **Performance**: speed and response time.
- **Usability**: UI and aesthetics, how easy it is for users.
- **Regression**: after a modification, check the change works and nothing else broke.

**Black-box vs white-box**

| Black-box (no look at code) | White-box (looks at internal structure) |
|---|---|
| Unit, integration, system, acceptance | Unit, integration, system |
| Usability, performance, beta, stress | |

**Test activities**: test design, test automation, test execution, test evaluation. Adjacent: management, maintenance, documentation.

| Activity | Key points |
|---|---|
| Design | The most critical job. Needs algorithms, discrete maths and domain knowledge. Typically cannot be automated. Includes expected outputs. |
| Automation | Convert test cases to scripts. Needs controllability and observability. Tool-specific. |
| Execution | Run tests and record results. Can be fully automated. |
| Evaluation | Judge the results and report errors. Hard part: isolating faults, especially in integration testing. |

**Testing goals by process maturity**

| Level | Thinking |
|---|---|
| 0 | Testing = debugging |
| 1 | Purpose is to show **correctness**. This is impossible. There is no stopping rule and no formal technique. |
| 2 | Purpose is to show **failures**. This is negative and makes testers and developers adversaries. Many companies are here. |
| 3 | Testing only shows presence of failures; the aim is to **reduce risk**. Testers and developers cooperate. |
| 4 | Testing is a **mental discipline** that improves quality. Test engineers can be technical leaders. |

The course targets level 3 and 4 thinking.

**Controllability and observability**
- **Controllability**: how easy it is to give inputs to the module under test (reach the module and run test cases on it).
- **Observability**: how easy it is to observe the module and check whether it behaved as expected.
- The module under test can be hidden deep in the code with no direct inputs.

## 4. JUnit
- Open-source Java framework for repeatable automated tests. It is an instance of the **xUnit** architecture. Site: junit.org.
- Runs from the command line or in IDEs (Eclipse, IntelliJ, NetBeans, VS Code).
- Features:
  - Assertions
  - Test fixtures for shared data
  - Test suites
  - Graphical and textual test runners
- Used mainly for **unit and integration** testing, not system testing.
- One test = one test method. A test class holds test methods plus setup and teardown methods.
- Assertion methods return `void`. Examples: `assertTrue(boolean)`, `assertTrue(String, boolean)`, `fail(String)`.
- Each test method checks a condition and reports pass or fail to the test runner.

**Test fixture** = shared state of the test: objects and variables used by more than one test.
- Prefix values: initialise in `@BeforeEach` / `@BeforeAll`.
- Postfix values: reset in `@AfterEach` / `@AfterAll`.
- Declare fixture objects as instance variables. Tests do not share state.

```java
class MyFirstJUnitJupiterTests {
    private final Calculator calculator = new Calculator();
    @Test
    void addition() { assertEquals(5, calculator.add(2, 3)); }  // 2,3 inputs; 5 expected
}
```

**Min example from the slides**
```java
private List<String> list;            // fixture
@BeforeEach public void setUp()    { list = new ArrayList<String>(); }   // prefix
@AfterEach  public void tearDown() { list = null; }                      // postfix

@Test public void testForNullList() {          // fail() style
    list = null;
    try { Min.min(list); } catch (NullPointerException e) { return; }
    fail("NullPointerException expected");
}
@Test(expected = NullPointerException.class)   // expected-exception style
public void testForSoloNullElement() { list.add(null); Min.min(list); }
```
**Data-driven tests**: a constructor is called for each set of test values, and the same tests run on each set. The data collection is a method tagged `@Parameters`.

> Slides mix JUnit 4 (`@Before`, `@Test(expected=...)`, `org.junit.Assert`) and JUnit 5 (`@BeforeEach`, `org.junit.jupiter.api`). The assignment uses JUnit 4 and `setUp()`.

## 5. Assignment: worked answers

| Q | Answer | Why |
|---|---|---|
| 1 | Performance testing | Speed and response time under load |
| 2 | Usability testing | User-friendliness |
| 3 | `age1 > 18 && score1 > 51` | `score` is decremented before the `> 50` check, so the original score must be above 51 |
| 4 | b, d | Poorly tested software has more errors. Even after testing there can still be errors. (a and c are false: testing starts early, and running systems can be fixed.) |
| 5 | Unit, Integration, System, Acceptance, Beta (2,4,3,5,1) | Order of levels |
| 6 | `updateBlock`: integration. `createBlock`: unit | `createBlock` and `packBlock` are in the same component C1. `updateBlock` (C2) calls `packBlock` in C1, which crosses components. |
| 7 | Regression testing | Re-test after a fix |
| 8 | Level 1 | The minimum that still checks correctness |
| 9 | `a1+b1 < 5 && b1 < 9` | `b` is incremented before the `< 10` check, so b1 must be below 9 |
| 10 | `@Suite.SuiteClasses({JUnitTest1.class, JUnitTest2.class})` | Suite takes class literals |
| 11 | `public void setUp()` | The JUnit fixture setup method |
| 12 | a, d | `setName` assigns to a **local** `name`, so the field stays `null`. Assertions that hold on `null` pass. |
| 13 | `testCase1` only | `min` starts at 0, so an all-positive list returns 0. Only `testCase1` (all > 0, expected 1) exposes it. The other cases include a value <= 0 and still give the right answer. |

## Extra points that show up in quizzes
These are not all on the lecture slides. They come from a student study guide, so check them against your own notes.

- **RIPR model**: for a fault to cause a failure the test must **R**each it, **I**nfect the state, **P**ropagate the bad state to the output, and the output must be **R**evealed (actually checked). The automation slide refers to RIPR. Fault executed but test passes means infection or propagation failed.
- **Test requirement vs test case**: a test requirement is an abstract obligation (for example "visit node 5"). A test case is the concrete inputs and expected outputs that satisfy it.
- **Test oracle**: whatever decides pass or fail, for example `assertEquals`.
- **Test stub vs driver**: a stub stands in for a missing callee. A driver stands in for a missing caller.
- **Verification vs validation, a warning**: the study guide calls testing "validation" and verification "static". The lecture slides say testing deals **mainly with verification**. Answer in the lecture's terms.
- **TDD**: the test is written first.

## Spot the failing test (a recurring Quiz 1 question)
You get buggy code and four `@Test` methods and must say which fail. Check, in order:
1. **Loop bounds**: starting at 1 skips index 0. Stopping at `length - 1` misses the last element.
2. **Initial value**: `int min = 0` is wrong for an all-positive list (this week's Q13).
3. **Local variable shadowing the field** (this week's Q12).
4. **Inverted predicate**, such as `% 2 == 1` instead of `== 0`.
5. **A bug is masked** when the expected value equals the default value (0), so check which test data actually exposes it.
6. **Java gotchas**: `==` on Strings compares references. `assertNull` on a primitive never passes. A subclass constructor that does not call `super(...)` silently calls the no-arg parent constructor.

## Quick revision
- Fault (static defect) causes error (bad state), which shows as failure (wrong output).
- Verification = building it right per the phase spec. Validation = meets the requirements at the end.
- Levels: unit, integration, system, acceptance, beta.
- Regression testing = re-test after a change.
- Black-box = functionality only. White-box = code structure.
- Maturity: 0 debug, 1 correctness, 2 find failures, 3 reduce risk, 4 mental discipline.
- Controllability = reach and feed the module. Observability = see and check its behaviour.
- Prefix and postfix values map to `@BeforeEach` and `@AfterEach`.
- Test design is the hard, non-automatable step. Execution can be fully automated.

## Self-check
<details><summary>1. A bug in a method corrupts a variable, but the program's final output is still correct. Which of fault, error, failure occurred?</summary>A fault and an error occurred. No failure did, because the bad state never reached the output.</details>
<details><summary>2. Why can't Level 1 thinking ("show correctness") work?</summary>Correctness cannot be shown by testing. If no failures appear you cannot tell good software from bad tests, and there is no stopping rule or formal technique.</details>
<details><summary>3. Which level of testing does a method need if it calls a method in a different component?</summary>Integration testing. Unit testing is enough only when the called methods are in the same component.</details>
<details><summary>4. Verification values vs exit values?</summary>Both are postfix values. Verification values show the results of the test. Exit values terminate the program or return it to a stable state.</details>
<details><summary>5. For `if (a+b<5){ b=b+1; if (b<10) error; }`, which condition reaches `error`?</summary>`a+b < 5 && b < 9` (the original b).</details>
<details><summary>6. Why does only one of four tests expose the bug in `findMin` with `min = 0`?</summary>Only an all-positive list makes the wrong initial 0 the returned minimum. Lists containing a value <= 0 return the right answer.</details>
<details><summary>7. Which JUnit annotation runs before every test method, and which runs once before all?</summary>`@BeforeEach` runs before every test method. `@BeforeAll` runs once before all of them.</details>
<details><summary>8. Name two test types that are black-box only.</summary>Any two of: acceptance, usability, performance, beta, stress.</details>
