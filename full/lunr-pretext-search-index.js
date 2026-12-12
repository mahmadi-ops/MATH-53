var ptx_lunr_search_style = "textbook";
var ptx_lunr_docs = [
{
  "id": "sec-systems-of-linear-equations",
  "level": "1",
  "url": "sec-systems-of-linear-equations.html",
  "type": "Section",
  "number": "1.1",
  "title": "Systems of Linear Equations",
  "body": " Systems of Linear Equations   Linear algebra begins with a very concrete question: given several linear equations in several unknowns, which assignments of values to the unknowns satisfy all of them at once? This section fixes the vocabulary and looks at what the answer can look like.    Systems, Solutions, and Consistency   Linear Equation   A linear equation in the variables can be written as where the coefficients and the constant are known real numbers. We seek real values of the variables. A system is a collection of equations to be satisfied simultaneously.     Recognizing Linear Equations   Which of the equations , , , , and are linear?    The equations and are linear; a variable may have coefficient zero and be absent from an equation. The equations , , and are not linear: they contain a product of unknowns, a squared unknown, or an unknown in a denominator.     The Parts of a System   The following is a system of linear equations : Identify its variables, its coefficients, and its constant terms.    Its variables are , , ; its coefficients , the numbers multiplying the variables, are in the first equation and in the second; and its constant terms , on the right-hand sides, are and .    Coefficients can be read off like this only once each equation is in the standard form of : every variable on the left, in a fixed order, and the constant alone on the right.   Standard Form and Zero Coefficients   Put the following equations into standard form, with the variables in the order : List all the coefficients of each equation, including any zero coefficients.    In the first equation, add to both sides to get , that is, . In the second, expand the product and put the variables in order: . In standard form the system is with coefficients in the first equation and in the second, and constant terms and .     Solution of a System   A solution to a system of linear equations is an assignment of values to the variables that is a solution to every equation in the system.     Checking Candidate Solutions   For the system of , decide which of the following are solutions:      (a) is a solution. Substituting,    (b) is also a solution. The same substitution gives and .   (c) is not a solution. The first equation gives . It fails the first equation, and a solution must satisfy every equation in the system.     Consistent and Inconsistent Systems   A system of linear equations is consistent if it has at least one solution, and inconsistent if it has no solutions.     An Inconsistent System   The system of is consistent, since we exhibited two solutions above. By contrast, consider Why is the above system inconsistent?    The two equations have identical left-hand sides. Any assignment of values to produces one and the same number , and that single number cannot equal both and . Hence no assignment satisfies both equations, and the system has no solutions.      Graphical Solutions   Two Equations in Two Variables   Consider the system of linear equations in two variables   A solution to this system is a pair of real numbers satisfying these two equations. Graphically, a solution to this system is the point of intersection of these two lines. Find all solutions of this system.    Add the equations: Substitute into one of the equations: The unique solution is , which is exactly the point where the two lines cross.     The lines and meet at the single point , the unique solution of the system.   Two lines in the xy-plane, x+y=1 and y-x=1, crossing at the single point (0,1).         x+y=1     y-x=1     (0,1)                A linear equation in two variables with at least one nonzero coefficient describes a line in the -coordinate plane. For a system of two such equations, there are three possibilities.   The three possibilities for a system of two linear equations in two variables.    No solution: the lines are parallel and never meet.   Two parallel lines with the same slope that never cross.                      A unique solution: the lines cross at exactly one point.   Two lines with different slopes crossing at one marked point.                        Infinitely many solutions: the two equations describe the same line.   A single line drawn twice, a thin black line on top of a thick olive one, so every point is shared.                        One Family, All Three Cases   For all real numbers and , classify the solution set of Give exact conditions on and for one solution, no solutions, and infinitely many solutions; find all solutions in every consistent case; and interpret each case as intersecting, parallel, or coincident lines. Why would dividing by before separating cases lose answers?    Subtracting the first equation from the second gives Every solution of the system satisfies this equation. Conversely, if and both hold, adding them gives back . So the system has exactly the same solutions as the pair , , and everything depends on whether is zero.   Case . Then and : exactly one solution, for every . The lines have slopes and , which differ, so they intersect in one point.   Case and . Both equations are , and the derived equation reads . The lines coincide, and every point with is a solution. The same thing happens whenever one equation is a nonzero multiple of the other: in , , both equations describe the line .   Case and . The derived equation reads with , which is impossible: no solutions. The lines and are parallel and distinct.  The formula has no meaning when , and dividing by at the start would silently assume . Both the coincident case and the parallel case live exactly at , so the division would discard every system except those with a unique solution. The three cases are the three pictures of .     Explore the family. In the olive line is fixed, and and set the second line. Before changing them, predict which value of makes the two lines parallel. Then move toward , from either side, and watch what happens to the point where the lines cross.   The lines (olive) and (mustard) of . In the interactive figure the sliders set and : changing turns the second line about the point , changing slides it up or down, and the readout names the case and gives the exact solution. With and , the starting position, the lines cross at ; with and they are parallel.    Notice what is missing from : there is no picture of a system with exactly two solutions, or exactly five. Two distinct lines can only meet once. That is no accident of the plane; it holds for any number of equations in any number of variables, and the reason is a short calculation.   Zero, One, or Infinitely Many Solutions   A system of linear equations has either no solution, exactly one solution, or infinitely many solutions.    We show that a system with two different solutions must have infinitely many. Suppose and are two different solutions of a system in the variables . For any real number , consider the assignment Take any equation of the system. Both given solutions satisfy it, so and . Substituting the new assignment, So the new assignment satisfies every equation of the system, for every real . Finally, different values of give different assignments: the two given solutions differ in some coordinate, say , and then takes a different value for each . Hence there are infinitely many solutions.    Geometrically, the assignments in the proof trace out the entire line through the two given solutions, exactly as in the third picture of . We will meet this line through two solutions again, in vector language, when we study homogeneous systems in the next chapter.    Parametric Form of a Solution Set   Parameter and Parametric Form   When a system of linear equations has infinitely many solutions, we describe all of them at once by formulas for the variables that contain one or more numbers which may take any real value. Such a number is called a parameter , and the formulas give the solution set in parametric form .     Describing Infinitely Many Solutions   Find all solutions of the system of linear equations in three variables that we saw in ,     To obtain all the solutions, add the two original equations to get . Thus . Substitution in the first equation gives Writing for , every solution must therefore have the form , , , where is a real number ( ). Conversely, substituting these expressions in the original equations gives for every real . Hence every parameter value works, and the formulas describe exactly all the solutions.  The number is a parameter ( ), and is the solution set in parametric form.  Notice that the two solutions we found in are recovered by taking and :      True or False: Combining Two Known Solutions    found two solutions of the system of , namely and . Combining times the first with times the second, coordinate by coordinate, gives the assignment Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     The coordinatewise sum of the two solutions, , is again a solution of the system.    False. The sum is the case , and its first left-hand side is , not . Each of the two solutions contributes to the first left-hand side, so their sum contributes .      Taking and gives , which is a solution of the system.    True. Substituting, and . A weight may be negative; what matters, as the next statement shows, is that the two weights add up to .      The assignment is a solution of the system exactly when .    True. Substituting into the left-hand sides, The second equation holds for every and , and the first holds exactly when , that is, when . Writing and , these solutions are , , .      The system has solutions that do not lie on the line through and .    False. Let be any solution. Adding the two equations gives , and then the first equation gives . So the solution is , which is the combination with and . Coordinate by coordinate, it is , a point of the line through the two given solutions. This is the line that appears in the proof of , and it is the whole solution set of .      If both constant terms of the system were replaced by , then the coordinatewise sum of any two solutions of the new system would again be a solution of the new system.    True. Each solution of the new system makes both left-hand sides equal to , so the sum of two solutions makes them equal to . For the original system the obstruction is the nonzero constant : a combination contributes to the first left-hand side, and this equals only when the weights add up to . We return to systems whose constant terms are all , the homogeneous systems, in the next chapter.      Geometric Interpretation of the Solution Set  What does the solution set of look like? Each of the two equations describes a plane in three-dimensional coordinate space, and these two planes intersect in a line: the line traced out by the parametric equations above as runs through . (Two planes can also be parallel and distinct, giving no solutions, or coincide, giving a whole plane of solutions; these particular planes meet in a line.)   The explorer uses the original first equation and to show the same solution line at a wider angle. To check this directly, the first equation gives . Substitution into either the original second equation or the new second equation gives . Thus the two pairs of equations have exactly the same solutions.   Predict before exploring. As changes, can the point leave either of these two planes? Suppose a third equation is added to the system. Which of the three candidates will keep the entire line of solutions, which will cut it down to a single point, and which will leave no solutions at all?   Explore the solution set. The moving point lies on the intersection of and , which describe the same solution line as . The wine highlight always represents the common solutions of all active equations. Use the parameter slider, third-plane menu, and camera controls, or play the captioned guide. The window shows only part of the infinite planes and line.   Along this line, substitution gives Adding forces , leaving just . Adding keeps the whole line because for every . Adding leaves no common solution because it would require .   Why does one free parameter describe a line? What changes when the third equation is added?   So far we have found solution sets by ad hoc substitution. The rest of the chapter develops a systematic method for the central computational problem.   The Central Problem  Find all solutions to a system of linear equations in variables, i.e., solve a system of linear equations .    "
},
{
  "id": "def-linear-equation",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#def-linear-equation",
  "type": "Definition",
  "number": "1.1",
  "title": "Linear Equation.",
  "body": " Linear Equation   A linear equation in the variables can be written as where the coefficients and the constant are known real numbers. We seek real values of the variables. A system is a collection of equations to be satisfied simultaneously.   "
},
{
  "id": "eg-linear-nonlinear",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-linear-nonlinear",
  "type": "Example",
  "number": "1.2",
  "title": "Recognizing Linear Equations.",
  "body": " Recognizing Linear Equations   Which of the equations , , , , and are linear?    The equations and are linear; a variable may have coefficient zero and be absent from an equation. The equations , , and are not linear: they contain a product of unknowns, a squared unknown, or an unknown in a denominator.   "
},
{
  "id": "eg-system-vocabulary",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-system-vocabulary",
  "type": "Example",
  "number": "1.3",
  "title": "The Parts of a System.",
  "body": " The Parts of a System   The following is a system of linear equations : Identify its variables, its coefficients, and its constant terms.    Its variables are , , ; its coefficients , the numbers multiplying the variables, are in the first equation and in the second; and its constant terms , on the right-hand sides, are and .   "
},
{
  "id": "eg-standard-form",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-standard-form",
  "type": "Example",
  "number": "1.4",
  "title": "Standard Form and Zero Coefficients.",
  "body": " Standard Form and Zero Coefficients   Put the following equations into standard form, with the variables in the order : List all the coefficients of each equation, including any zero coefficients.    In the first equation, add to both sides to get , that is, . In the second, expand the product and put the variables in order: . In standard form the system is with coefficients in the first equation and in the second, and constant terms and .   "
},
{
  "id": "def-solution",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#def-solution",
  "type": "Definition",
  "number": "1.5",
  "title": "Solution of a System.",
  "body": " Solution of a System   A solution to a system of linear equations is an assignment of values to the variables that is a solution to every equation in the system.   "
},
{
  "id": "eg-checking-solutions",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-checking-solutions",
  "type": "Example",
  "number": "1.6",
  "title": "Checking Candidate Solutions.",
  "body": " Checking Candidate Solutions   For the system of , decide which of the following are solutions:      (a) is a solution. Substituting,    (b) is also a solution. The same substitution gives and .   (c) is not a solution. The first equation gives . It fails the first equation, and a solution must satisfy every equation in the system.   "
},
{
  "id": "def-consistent",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#def-consistent",
  "type": "Definition",
  "number": "1.7",
  "title": "Consistent and Inconsistent Systems.",
  "body": " Consistent and Inconsistent Systems   A system of linear equations is consistent if it has at least one solution, and inconsistent if it has no solutions.   "
},
{
  "id": "eg-inconsistent",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-inconsistent",
  "type": "Example",
  "number": "1.8",
  "title": "An Inconsistent System.",
  "body": " An Inconsistent System   The system of is consistent, since we exhibited two solutions above. By contrast, consider Why is the above system inconsistent?    The two equations have identical left-hand sides. Any assignment of values to produces one and the same number , and that single number cannot equal both and . Hence no assignment satisfies both equations, and the system has no solutions.   "
},
{
  "id": "eg-two-lines",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-two-lines",
  "type": "Example",
  "number": "1.9",
  "title": "Two Equations in Two Variables.",
  "body": " Two Equations in Two Variables   Consider the system of linear equations in two variables   A solution to this system is a pair of real numbers satisfying these two equations. Graphically, a solution to this system is the point of intersection of these two lines. Find all solutions of this system.    Add the equations: Substitute into one of the equations: The unique solution is , which is exactly the point where the two lines cross.   "
},
{
  "id": "fig-two-lines-intersect",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#fig-two-lines-intersect",
  "type": "Figure",
  "number": "1.10",
  "title": "",
  "body": " The lines and meet at the single point , the unique solution of the system.   Two lines in the xy-plane, x+y=1 and y-x=1, crossing at the single point (0,1).         x+y=1     y-x=1     (0,1)               "
},
{
  "id": "fig-three-possibilities",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#fig-three-possibilities",
  "type": "Figure",
  "number": "1.11",
  "title": "",
  "body": " The three possibilities for a system of two linear equations in two variables.    No solution: the lines are parallel and never meet.   Two parallel lines with the same slope that never cross.                      A unique solution: the lines cross at exactly one point.   Two lines with different slopes crossing at one marked point.                        Infinitely many solutions: the two equations describe the same line.   A single line drawn twice, a thin black line on top of a thick olive one, so every point is shared.                      "
},
{
  "id": "eg-family-of-lines",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-family-of-lines",
  "type": "Example",
  "number": "1.12",
  "title": "One Family, All Three Cases.",
  "body": " One Family, All Three Cases   For all real numbers and , classify the solution set of Give exact conditions on and for one solution, no solutions, and infinitely many solutions; find all solutions in every consistent case; and interpret each case as intersecting, parallel, or coincident lines. Why would dividing by before separating cases lose answers?    Subtracting the first equation from the second gives Every solution of the system satisfies this equation. Conversely, if and both hold, adding them gives back . So the system has exactly the same solutions as the pair , , and everything depends on whether is zero.   Case . Then and : exactly one solution, for every . The lines have slopes and , which differ, so they intersect in one point.   Case and . Both equations are , and the derived equation reads . The lines coincide, and every point with is a solution. The same thing happens whenever one equation is a nonzero multiple of the other: in , , both equations describe the line .   Case and . The derived equation reads with , which is impossible: no solutions. The lines and are parallel and distinct.  The formula has no meaning when , and dividing by at the start would silently assume . Both the coincident case and the parallel case live exactly at , so the division would discard every system except those with a unique solution. The three cases are the three pictures of .   "
},
{
  "id": "fig-line-family",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#fig-line-family",
  "type": "Figure",
  "number": "1.13",
  "title": "",
  "body": " The lines (olive) and (mustard) of . In the interactive figure the sliders set and : changing turns the second line about the point , changing slides it up or down, and the readout names the case and gives the exact solution. With and , the starting position, the lines cross at ; with and they are parallel.   "
},
{
  "id": "thm-zero-one-infinitely-many",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#thm-zero-one-infinitely-many",
  "type": "Theorem",
  "number": "1.14",
  "title": "Zero, One, or Infinitely Many Solutions.",
  "body": " Zero, One, or Infinitely Many Solutions   A system of linear equations has either no solution, exactly one solution, or infinitely many solutions.    We show that a system with two different solutions must have infinitely many. Suppose and are two different solutions of a system in the variables . For any real number , consider the assignment Take any equation of the system. Both given solutions satisfy it, so and . Substituting the new assignment, So the new assignment satisfies every equation of the system, for every real . Finally, different values of give different assignments: the two given solutions differ in some coordinate, say , and then takes a different value for each . Hence there are infinitely many solutions.   "
},
{
  "id": "def-parameter",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#def-parameter",
  "type": "Definition",
  "number": "1.15",
  "title": "Parameter and Parametric Form.",
  "body": " Parameter and Parametric Form   When a system of linear equations has infinitely many solutions, we describe all of them at once by formulas for the variables that contain one or more numbers which may take any real value. Such a number is called a parameter , and the formulas give the solution set in parametric form .   "
},
{
  "id": "eg-parametric-solution",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-parametric-solution",
  "type": "Example",
  "number": "1.16",
  "title": "Describing Infinitely Many Solutions.",
  "body": " Describing Infinitely Many Solutions   Find all solutions of the system of linear equations in three variables that we saw in ,     To obtain all the solutions, add the two original equations to get . Thus . Substitution in the first equation gives Writing for , every solution must therefore have the form , , , where is a real number ( ). Conversely, substituting these expressions in the original equations gives for every real . Hence every parameter value works, and the formulas describe exactly all the solutions.  The number is a parameter ( ), and is the solution set in parametric form.  Notice that the two solutions we found in are recovered by taking and :    "
},
{
  "id": "eg-combining-solutions",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#eg-combining-solutions",
  "type": "Example",
  "number": "1.17",
  "title": "True or False: Combining Two Known Solutions.",
  "body": " True or False: Combining Two Known Solutions    found two solutions of the system of , namely and . Combining times the first with times the second, coordinate by coordinate, gives the assignment Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     The coordinatewise sum of the two solutions, , is again a solution of the system.    False. The sum is the case , and its first left-hand side is , not . Each of the two solutions contributes to the first left-hand side, so their sum contributes .      Taking and gives , which is a solution of the system.    True. Substituting, and . A weight may be negative; what matters, as the next statement shows, is that the two weights add up to .      The assignment is a solution of the system exactly when .    True. Substituting into the left-hand sides, The second equation holds for every and , and the first holds exactly when , that is, when . Writing and , these solutions are , , .      The system has solutions that do not lie on the line through and .    False. Let be any solution. Adding the two equations gives , and then the first equation gives . So the solution is , which is the combination with and . Coordinate by coordinate, it is , a point of the line through the two given solutions. This is the line that appears in the proof of , and it is the whole solution set of .      If both constant terms of the system were replaced by , then the coordinatewise sum of any two solutions of the new system would again be a solution of the new system.    True. Each solution of the new system makes both left-hand sides equal to , so the sum of two solutions makes them equal to . For the original system the obstruction is the nonzero constant : a combination contributes to the first left-hand side, and this equals only when the weights add up to . We return to systems whose constant terms are all , the homogeneous systems, in the next chapter.    "
},
{
  "id": "rem-geometric-interpretation",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#rem-geometric-interpretation",
  "type": "Remark",
  "number": "1.18",
  "title": "Geometric Interpretation of the Solution Set.",
  "body": " Geometric Interpretation of the Solution Set  What does the solution set of look like? Each of the two equations describes a plane in three-dimensional coordinate space, and these two planes intersect in a line: the line traced out by the parametric equations above as runs through . (Two planes can also be parallel and distinct, giving no solutions, or coincide, giving a whole plane of solutions; these particular planes meet in a line.)  "
},
{
  "id": "rem-central-problem",
  "level": "2",
  "url": "sec-systems-of-linear-equations.html#rem-central-problem",
  "type": "Remark",
  "number": "1.19",
  "title": "The Central Problem.",
  "body": " The Central Problem  Find all solutions to a system of linear equations in variables, i.e., solve a system of linear equations .  "
},
{
  "id": "sec-elementary-operations",
  "level": "1",
  "url": "sec-elementary-operations.html",
  "type": "Section",
  "number": "1.2",
  "title": "Elementary Operations",
  "body": " Elementary Operations   The strategy for solving a system is to replace it, step by step, with a simpler system that has exactly the same solutions. This section identifies the three operations that are guaranteed to preserve the solution set.    Equivalent Systems   Two systems of linear equations are equivalent if they have exactly the same solutions.     Two Equivalent Systems   Show that the following systems of linear equations have the same solutions and hence are equivalent:     Indeed, each has the single solution . The second system is visibly easier to read the solution off of, and that is the whole idea: we solve a system of linear equations by using elementary operations to transform the system into an equivalent but simpler system from which the solution can be easily obtained.     Elementary Operations   The following three operations on a system of linear equations are called elementary operations .  Interchange: interchange two equations.  Scaling: multiply an equation by a nonzero number.    Replacement: replace an equation by the sum of itself and a multiple of a different equation. (Briefly: add a multiple of one equation to another.)       A shorthand for the three operations saves a great deal of writing. With standing for the th equation of the system, we write In a replacement , the equation written last , , is the one that changes; equation is only read, and stays as it was. A replacement is also called an elimination step, because its usual purpose is to remove a variable from equation .  The whole method of this chapter rests on one fact: these operations never change the solution set.   Elementary Operations Preserve Solutions   If one system of linear equations is obtained from another by an elementary operation, then the two systems are equivalent.    Suppose the new system is obtained from the old one by an elementary operation. Every solution of the old system is a solution of the new one, because each equation of the new system is built from equations of the old system by arithmetic: interchanging equations changes nothing; if numbers satisfy an equation then they satisfy any nonzero multiple of it; and if numbers satisfy two equations, then they satisfy the sum of one with any multiple of the other.  For the reverse direction, observe that each elementary operation can be undone by an elementary operation of the same type: interchange the same two equations again, multiply by the reciprocal of the scaling factor, or subtract the same multiple that was added. So the old system is obtained from the new one by an elementary operation, and by the first paragraph every solution of the new system is a solution of the old one. The two systems therefore have exactly the same solutions.    Nothing is lost and nothing is gained which is exactly why we are free to apply elementary operations as often as we like, in any order, until the system becomes simple enough to read the solutions off.   The Three Operations in Action   Consider the system of linear equations Use the three elementary operations, one after another, to eliminate from the second equation.    The operations are applied in sequence : each one acts on the system produced by the one before, not on the original system. This is how they are always used in practice.   Interchange the first two equations,  , to bring the equation with the simplest -term to the top:    Multiply the first equation by ,  , so that it begins with :    Add times the first equation to the second equation,  : Here the second equation became , i.e., . Notice that has been eliminated from that equation this is exactly the effect we will exploit systematically. By , every system along the way is equivalent to the one we started with.    One thing about this computation is worth noticing. The variable names were carried along at every step but never actually did anything all the work was done on the coefficients and constants. The next section turns this observation into a bookkeeping device.   True or False: Shared Solutions versus Equivalent Systems   Let and be the first and second systems of , and let and be two more systems: Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     The operations , then , then , then , each applied to the system produced by the one before, carry system to system .    True. Step by step, The last system is . By , each step preserves the solution set, so and are equivalent, and we know this without solving either system.      Systems and both have the solution , so they are equivalent.    False. The pair solves , since and , but not , since . Geometrically, both equations of describe the line and both equations of describe the line . The two lines share only the point , while each system has infinitely many solutions. Sharing one solution is not the same as having the same solutions.      If two systems each have exactly one solution, and it is the same solution for both, then the two systems are equivalent.    True. Each solution set consists of that one solution and nothing else, so the two solution sets are equal. This is why the check in was enough: each system there was known to have the single solution .      To prove that two systems are equivalent, it is enough to show that every solution of the first system is also a solution of the second.    False. Two systems are equivalent when their solution sets are equal, and that requires two inclusions: every solution of the first system solves the second, and every solution of the second solves the first. For example, the only solution of the system , is , which also solves . But has other solutions, such as , so the two systems are not equivalent.     "
},
{
  "id": "def-equivalent-systems",
  "level": "2",
  "url": "sec-elementary-operations.html#def-equivalent-systems",
  "type": "Definition",
  "number": "1.20",
  "title": "Equivalent Systems.",
  "body": " Equivalent Systems   Two systems of linear equations are equivalent if they have exactly the same solutions.   "
},
{
  "id": "eg-equivalent-systems",
  "level": "2",
  "url": "sec-elementary-operations.html#eg-equivalent-systems",
  "type": "Example",
  "number": "1.21",
  "title": "Two Equivalent Systems.",
  "body": " Two Equivalent Systems   Show that the following systems of linear equations have the same solutions and hence are equivalent:     Indeed, each has the single solution . The second system is visibly easier to read the solution off of, and that is the whole idea: we solve a system of linear equations by using elementary operations to transform the system into an equivalent but simpler system from which the solution can be easily obtained.   "
},
{
  "id": "def-elementary-operations",
  "level": "2",
  "url": "sec-elementary-operations.html#def-elementary-operations",
  "type": "Definition",
  "number": "1.22",
  "title": "Elementary Operations.",
  "body": " Elementary Operations   The following three operations on a system of linear equations are called elementary operations .  Interchange: interchange two equations.  Scaling: multiply an equation by a nonzero number.    Replacement: replace an equation by the sum of itself and a multiple of a different equation. (Briefly: add a multiple of one equation to another.)      "
},
{
  "id": "p-equation-shorthand",
  "level": "2",
  "url": "sec-elementary-operations.html#p-equation-shorthand",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "elimination "
},
{
  "id": "rem-operations-reversible",
  "level": "2",
  "url": "sec-elementary-operations.html#rem-operations-reversible",
  "type": "Theorem",
  "number": "1.23",
  "title": "Elementary Operations Preserve Solutions.",
  "body": " Elementary Operations Preserve Solutions   If one system of linear equations is obtained from another by an elementary operation, then the two systems are equivalent.    Suppose the new system is obtained from the old one by an elementary operation. Every solution of the old system is a solution of the new one, because each equation of the new system is built from equations of the old system by arithmetic: interchanging equations changes nothing; if numbers satisfy an equation then they satisfy any nonzero multiple of it; and if numbers satisfy two equations, then they satisfy the sum of one with any multiple of the other.  For the reverse direction, observe that each elementary operation can be undone by an elementary operation of the same type: interchange the same two equations again, multiply by the reciprocal of the scaling factor, or subtract the same multiple that was added. So the old system is obtained from the new one by an elementary operation, and by the first paragraph every solution of the new system is a solution of the old one. The two systems therefore have exactly the same solutions.   "
},
{
  "id": "eg-elementary-operations",
  "level": "2",
  "url": "sec-elementary-operations.html#eg-elementary-operations",
  "type": "Example",
  "number": "1.24",
  "title": "The Three Operations in Action.",
  "body": " The Three Operations in Action   Consider the system of linear equations Use the three elementary operations, one after another, to eliminate from the second equation.    The operations are applied in sequence : each one acts on the system produced by the one before, not on the original system. This is how they are always used in practice.   Interchange the first two equations,  , to bring the equation with the simplest -term to the top:    Multiply the first equation by ,  , so that it begins with :    Add times the first equation to the second equation,  : Here the second equation became , i.e., . Notice that has been eliminated from that equation this is exactly the effect we will exploit systematically. By , every system along the way is equivalent to the one we started with.   "
},
{
  "id": "eg-shared-versus-equivalent",
  "level": "2",
  "url": "sec-elementary-operations.html#eg-shared-versus-equivalent",
  "type": "Example",
  "number": "1.25",
  "title": "True or False: Shared Solutions versus Equivalent Systems.",
  "body": " True or False: Shared Solutions versus Equivalent Systems   Let and be the first and second systems of , and let and be two more systems: Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     The operations , then , then , then , each applied to the system produced by the one before, carry system to system .    True. Step by step, The last system is . By , each step preserves the solution set, so and are equivalent, and we know this without solving either system.      Systems and both have the solution , so they are equivalent.    False. The pair solves , since and , but not , since . Geometrically, both equations of describe the line and both equations of describe the line . The two lines share only the point , while each system has infinitely many solutions. Sharing one solution is not the same as having the same solutions.      If two systems each have exactly one solution, and it is the same solution for both, then the two systems are equivalent.    True. Each solution set consists of that one solution and nothing else, so the two solution sets are equal. This is why the check in was enough: each system there was known to have the single solution .      To prove that two systems are equivalent, it is enough to show that every solution of the first system is also a solution of the second.    False. Two systems are equivalent when their solution sets are equal, and that requires two inclusions: every solution of the first system solves the second, and every solution of the second solves the first. For example, the only solution of the system , is , which also solves . But has other solutions, such as , so the two systems are not equivalent.    "
},
{
  "id": "sec-augmented-matrix",
  "level": "1",
  "url": "sec-augmented-matrix.html",
  "type": "Section",
  "number": "1.3",
  "title": "The Augmented Matrix and Echelon Forms",
  "body": " The Augmented Matrix and Echelon Forms   When we apply elementary operations, the variable names never change only the coefficients and constants do. So we may as well drop the variables and record just the numbers. This bookkeeping device is the augmented matrix.    The Augmented Matrix   Augmented, Coefficient, and Constant Matrix   Consider a system of linear equations in variables, written with the variables in the same order in every equation and the constants on the right.     The coefficient matrix is the rectangular array of numbers with rows and columns whose th row lists the coefficients of the th equation.    The constant matrix is the column of the constants.    The augmented matrix is the coefficient matrix with the constant matrix added as a last column, set off by a vertical line.        Forming the Augmented Matrix   Form the augmented matrix of the system of linear equations Then write down its coefficient matrix and its constant matrix.    By , the system is represented by the augmented matrix   Its coefficient matrix and its constant matrix are     The three elementary operations of become elementary row operations on the augmented matrix. The shorthand is the one we used for equations, with denoting row , in place of : In a replacement , the row written last , , is the row that changes; row is only read, and is left as it was. Thus means replace row by row minus twice row , and row stays put. (Some books write this operation as ; the meaning is the same.) When two operations are written on one arrow, the one above the arrow is performed first.   Row Equivalence   Two matrices and are row equivalent , written , if one can be obtained from the other by a sequence of elementary row operations.    Since row operations on an augmented matrix are exactly elementary operations on the corresponding system, says: if the augmented matrices of two systems are row equivalent, then the systems are equivalent . This is the principle behind everything that follows.   Row Operations on an Augmented Matrix   Consider the system of linear equations with augmented matrix . Carry out the operations of in matrix form.    In the new notation the three operations are , , and . Each acts on the rows of the matrix exactly as it acted on the equations, and each is applied to the matrix produced by the one before.   Interchange the first two rows,  :    Multiply the first row by ,  :    Add times the first row to the second row,  : The new second row is , the same arithmetic as in , with the variable names left out. Read as a system, the last matrix is exactly the system that example ended with.      Row-Echelon and Reduced Row-Echelon Matrices   Row-Echelon Matrix   The first nonzero entry in a nonzero row is its leading entry . A matrix is in row-echelon form ( REF ), or is a row-echelon matrix , if  All rows consisting entirely of zeros are at the bottom.   The leading entry of each nonzero row is strictly to the right of the leading entry of the row above it.   All entries below each leading entry are zero.       Reduced Row-Echelon Matrix   A matrix is in reduced row-echelon form ( RREF ), or is a reduced row-echelon matrix , if  It is in row-echelon form.  The leading entry in each nonzero row is .  Each leading is the only nonzero entry in its column.       The shapes of a row-echelon matrix (left) and of a reduced row-echelon matrix (right). Here stands for any nonzero real number and for any real number. In the reduced shape every leading entry is , and every other entry of its column is .             Pivots, Basic Variables, and Free Variables   Pivots and Variables      A pivot position in a matrix is a location in that corresponds to a leading entry in a row-echelon form of , that is, in a row-echelon matrix row equivalent to . A pivot column is a column containing a pivot position. A leading entry need not equal in row-echelon form; in reduced row-echelon form, every leading entry is .    For an augmented matrix, the basic variables correspond to pivot columns of the coefficient matrix. The augmented column represents constants, not a variable, and is excluded when identifying basic or free variables.    The variables corresponding to nonpivot columns of the coefficient matrix are called free variables .       There is a question hiding in this definition. A matrix can be carried to row-echelon form by many different sequences of row operations, and different sequences can produce different row-echelon matrices (for instance, scaling a row of one gives another). Could two of them have their leading entries in different places, so that pivot column depends on who did the computation? The answer is no, because of the following theorem, which we state now and use freely.   Uniqueness of the Reduced Row-Echelon Form   Every matrix is row equivalent to one and only one reduced row-echelon matrix.    The next section gives an algorithm that reaches a reduced row-echelon matrix; the theorem says it is the reduced row-echelon matrix of , called the reduced row-echelon form of . Any row-echelon matrix row equivalent to can be finished off (by scaling rows and clearing entries above leading entries) into this same reduced matrix without moving its leading entries, so every row-echelon form of has its leading entries in the same positions. Pivot positions, pivot columns, and hence basic and free variables, are therefore properties of the matrix itself. We omit the proof.  The theorem also turns row equivalence into something we can test. To show that , it is enough to exhibit row operations leading from one matrix to the other. To show that two matrices are not row equivalent, no amount of failed attempts will do; we need the theorem.   Deciding Whether Two Matrices Are Row Equivalent   Let   Show that .  Find row operations that carry back to .  Is ?      (a) Three operations suffice:   (b) Undo the three operations in the reverse order: , then , then . This is why the definition can say one from the other without saying which: if , then .  (c) No. Continuing from with and then gives the reduced row-echelon form of : The matrix is already in reduced row-echelon form, and it is a different matrix. If were row equivalent to , then would be row equivalent to two different reduced row-echelon matrices, contradicting . In general, two matrices of the same size are row equivalent exactly when they have the same reduced row-echelon form.     Identifying Pivots and Free Variables   Suppose that the following matrix is the augmented matrix of a system of linear equations: Identify the pivot columns, the basic variables, and the free variables.    Note that the matrix is already in row-echelon form (though not reduced: there are nonzero entries above some leading entries). The leading entries sit in positions , , , and , so the pivot columns are columns , , , and .  Accordingly, , , , and are the basic variables, and the remaining variables (columns , , and ) that is, , , and  are the free variables.     A Pivot That Moves   For all real numbers and , classify the augmented matrix as in reduced row-echelon form, in row-echelon form but not reduced, or not in row-echelon form. In each case, identify the basic and the free variables. Explain why the number of free variables stays the same when the second pivot changes column. When , carry the matrix to reduced row-echelon form without assuming .    The matrix is in row-echelon form for every and : the zero row is at the bottom, the first row leads in column , and the second row's leading entry is either in column (if ) or the in column (if ). Either way, it lies strictly to the right of column , with only zeros below it. What depends on and is where the second pivot sits and whether the matrix is reduced.   Case . The pivot columns are and , so are basic and are free. The matrix is not reduced, because the entry above the second pivot is nonzero. Dividing the second row by and then clearing that entry,    Case . The second row is , so the pivot columns are and ; now are basic and are free. The matrix is reduced exactly when the entry above the pivot in column is zero. If , the replacement gives the reduced form with first row .  In summary, the matrix is in reduced row-echelon form exactly when , and in row-echelon form but not reduced otherwise. In every case there are two pivots, one in each nonzero row, and therefore two free variables. Setting does not remove the second pivot; it moves it to the right, to the next nonzero entry of the same row. What changes is which variable is free ( instead of ), not how many are.    Knowing what the target looks like, we can now describe how to get there: the next section gives the algorithm that transforms any matrix to row-echelon form, and then to reduced row-echelon form, by elementary row operations.   "
},
{
  "id": "def-augmented-matrix",
  "level": "2",
  "url": "sec-augmented-matrix.html#def-augmented-matrix",
  "type": "Definition",
  "number": "1.26",
  "title": "Augmented, Coefficient, and Constant Matrix.",
  "body": " Augmented, Coefficient, and Constant Matrix   Consider a system of linear equations in variables, written with the variables in the same order in every equation and the constants on the right.     The coefficient matrix is the rectangular array of numbers with rows and columns whose th row lists the coefficients of the th equation.    The constant matrix is the column of the constants.    The augmented matrix is the coefficient matrix with the constant matrix added as a last column, set off by a vertical line.      "
},
{
  "id": "eg-augmented-matrix",
  "level": "2",
  "url": "sec-augmented-matrix.html#eg-augmented-matrix",
  "type": "Example",
  "number": "1.27",
  "title": "Forming the Augmented Matrix.",
  "body": " Forming the Augmented Matrix   Form the augmented matrix of the system of linear equations Then write down its coefficient matrix and its constant matrix.    By , the system is represented by the augmented matrix   Its coefficient matrix and its constant matrix are    "
},
{
  "id": "p-row-operation-shorthand",
  "level": "2",
  "url": "sec-augmented-matrix.html#p-row-operation-shorthand",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "elementary row operations "
},
{
  "id": "def-row-equivalent",
  "level": "2",
  "url": "sec-augmented-matrix.html#def-row-equivalent",
  "type": "Definition",
  "number": "1.28",
  "title": "Row Equivalence.",
  "body": " Row Equivalence   Two matrices and are row equivalent , written , if one can be obtained from the other by a sequence of elementary row operations.   "
},
{
  "id": "eg-row-operations",
  "level": "2",
  "url": "sec-augmented-matrix.html#eg-row-operations",
  "type": "Example",
  "number": "1.29",
  "title": "Row Operations on an Augmented Matrix.",
  "body": " Row Operations on an Augmented Matrix   Consider the system of linear equations with augmented matrix . Carry out the operations of in matrix form.    In the new notation the three operations are , , and . Each acts on the rows of the matrix exactly as it acted on the equations, and each is applied to the matrix produced by the one before.   Interchange the first two rows,  :    Multiply the first row by ,  :    Add times the first row to the second row,  : The new second row is , the same arithmetic as in , with the variable names left out. Read as a system, the last matrix is exactly the system that example ended with.   "
},
{
  "id": "def-row-echelon",
  "level": "2",
  "url": "sec-augmented-matrix.html#def-row-echelon",
  "type": "Definition",
  "number": "1.30",
  "title": "Row-Echelon Matrix.",
  "body": " Row-Echelon Matrix   The first nonzero entry in a nonzero row is its leading entry . A matrix is in row-echelon form ( REF ), or is a row-echelon matrix , if  All rows consisting entirely of zeros are at the bottom.   The leading entry of each nonzero row is strictly to the right of the leading entry of the row above it.   All entries below each leading entry are zero.     "
},
{
  "id": "def-reduced-row-echelon",
  "level": "2",
  "url": "sec-augmented-matrix.html#def-reduced-row-echelon",
  "type": "Definition",
  "number": "1.31",
  "title": "Reduced Row-Echelon Matrix.",
  "body": " Reduced Row-Echelon Matrix   A matrix is in reduced row-echelon form ( RREF ), or is a reduced row-echelon matrix , if  It is in row-echelon form.  The leading entry in each nonzero row is .  Each leading is the only nonzero entry in its column.     "
},
{
  "id": "fig-echelon-shapes",
  "level": "2",
  "url": "sec-augmented-matrix.html#fig-echelon-shapes",
  "type": "Figure",
  "number": "1.32",
  "title": "",
  "body": " The shapes of a row-echelon matrix (left) and of a reduced row-echelon matrix (right). Here stands for any nonzero real number and for any real number. In the reduced shape every leading entry is , and every other entry of its column is .          "
},
{
  "id": "def-pivot",
  "level": "2",
  "url": "sec-augmented-matrix.html#def-pivot",
  "type": "Definition",
  "number": "1.33",
  "title": "Pivots and Variables.",
  "body": " Pivots and Variables      A pivot position in a matrix is a location in that corresponds to a leading entry in a row-echelon form of , that is, in a row-echelon matrix row equivalent to . A pivot column is a column containing a pivot position. A leading entry need not equal in row-echelon form; in reduced row-echelon form, every leading entry is .    For an augmented matrix, the basic variables correspond to pivot columns of the coefficient matrix. The augmented column represents constants, not a variable, and is excluded when identifying basic or free variables.    The variables corresponding to nonpivot columns of the coefficient matrix are called free variables .      "
},
{
  "id": "thm-rref-unique",
  "level": "2",
  "url": "sec-augmented-matrix.html#thm-rref-unique",
  "type": "Theorem",
  "number": "1.34",
  "title": "Uniqueness of the Reduced Row-Echelon Form.",
  "body": " Uniqueness of the Reduced Row-Echelon Form   Every matrix is row equivalent to one and only one reduced row-echelon matrix.   "
},
{
  "id": "subsec-pivots-5",
  "level": "2",
  "url": "sec-augmented-matrix.html#subsec-pivots-5",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "reduced row-echelon form of "
},
{
  "id": "eg-row-equivalence-test",
  "level": "2",
  "url": "sec-augmented-matrix.html#eg-row-equivalence-test",
  "type": "Example",
  "number": "1.35",
  "title": "Deciding Whether Two Matrices Are Row Equivalent.",
  "body": " Deciding Whether Two Matrices Are Row Equivalent   Let   Show that .  Find row operations that carry back to .  Is ?      (a) Three operations suffice:   (b) Undo the three operations in the reverse order: , then , then . This is why the definition can say one from the other without saying which: if , then .  (c) No. Continuing from with and then gives the reduced row-echelon form of : The matrix is already in reduced row-echelon form, and it is a different matrix. If were row equivalent to , then would be row equivalent to two different reduced row-echelon matrices, contradicting . In general, two matrices of the same size are row equivalent exactly when they have the same reduced row-echelon form.   "
},
{
  "id": "eg-identifying-pivots",
  "level": "2",
  "url": "sec-augmented-matrix.html#eg-identifying-pivots",
  "type": "Example",
  "number": "1.36",
  "title": "Identifying Pivots and Free Variables.",
  "body": " Identifying Pivots and Free Variables   Suppose that the following matrix is the augmented matrix of a system of linear equations: Identify the pivot columns, the basic variables, and the free variables.    Note that the matrix is already in row-echelon form (though not reduced: there are nonzero entries above some leading entries). The leading entries sit in positions , , , and , so the pivot columns are columns , , , and .  Accordingly, , , , and are the basic variables, and the remaining variables (columns , , and ) that is, , , and  are the free variables.   "
},
{
  "id": "eg-echelon-parameters",
  "level": "2",
  "url": "sec-augmented-matrix.html#eg-echelon-parameters",
  "type": "Example",
  "number": "1.37",
  "title": "A Pivot That Moves.",
  "body": " A Pivot That Moves   For all real numbers and , classify the augmented matrix as in reduced row-echelon form, in row-echelon form but not reduced, or not in row-echelon form. In each case, identify the basic and the free variables. Explain why the number of free variables stays the same when the second pivot changes column. When , carry the matrix to reduced row-echelon form without assuming .    The matrix is in row-echelon form for every and : the zero row is at the bottom, the first row leads in column , and the second row's leading entry is either in column (if ) or the in column (if ). Either way, it lies strictly to the right of column , with only zeros below it. What depends on and is where the second pivot sits and whether the matrix is reduced.   Case . The pivot columns are and , so are basic and are free. The matrix is not reduced, because the entry above the second pivot is nonzero. Dividing the second row by and then clearing that entry,    Case . The second row is , so the pivot columns are and ; now are basic and are free. The matrix is reduced exactly when the entry above the pivot in column is zero. If , the replacement gives the reduced form with first row .  In summary, the matrix is in reduced row-echelon form exactly when , and in row-echelon form but not reduced otherwise. In every case there are two pivots, one in each nonzero row, and therefore two free variables. Setting does not remove the second pivot; it moves it to the right, to the next nonzero entry of the same row. What changes is which variable is free ( instead of ), not how many are.   "
},
{
  "id": "sec-row-reduction",
  "level": "1",
  "url": "sec-row-reduction.html",
  "type": "Section",
  "number": "1.4",
  "title": "The Row Reduction Algorithm",
  "body": " The Row Reduction Algorithm   We now have all the pieces: elementary row operations preserve the solution set ( ), and echelon forms make the solution set easy to read off. The row reduction algorithm ties them together into a procedure that solves any system of linear equations.    The Algorithm   The Row Reduction Algorithm     Starting with the whole matrix, choose the leftmost column containing a nonzero entry among the remaining rows. If all remaining rows are zero, the forward phase is finished.  Interchange rows if necessary to put a nonzero entry of that column in the top remaining row. This entry is the next pivot.  Use row replacements to create zeros below the pivot.  Continue with the rows strictly below the pivot row and the columns strictly to the right of the pivot column. Repeat steps 1 3 until no rows or columns remain, or the remaining rows are zero. The matrix is now in row-echelon form.  Beginning with the rightmost pivot and working left, divide each pivot row by its pivot to make it , then use row replacements to create zeros above it. The result is reduced row-echelon form.       The Forward Phase and the Backward Phase  Note that steps 1 4 will produce a row-echelon matrix, and step 5 will convert it to a reduced row-echelon matrix:    Steps 1 4: the forward phase , to obtain a row-echelon form (REF).     Step 5: the backward phase , to obtain the reduced row-echelon form (RREF).   The forward phase involves choices which nonzero entry to swap into the pivot row, for instance and different choices produce different row-echelon matrices. The backward phase removes all such differences: by , everyone who row reduces the same matrix arrives at the same reduced row-echelon form.     The Three Possible Outcomes  The three graphical possibilities of correspond to three outcomes of the algorithm. The next three examples illustrate each in turn. Each system has three equations in three unknowns, so each equation is a plane in space and the solution set is whatever the three planes have in common; the interactive figures let you rotate the planes and see it.   A System with a Unique Solution   Solve the system     First rewrite each equation with the variables in the order and form the augmented matrix. The forward phase gives which is a row-echelon matrix.  Now the backward phase: a reduced row-echelon matrix.  Reading off the rows, a unique solution. Every column of the coefficient matrix is a pivot column, so there are no free variables.   The three planes meet at exactly one point, , the unique solution. Drag the picture (or use the camera sliders) to rotate it, and switch planes off to see that any two of them meet in a whole dashed line: it is the third equation that cuts the line down to a point. The drawing shows finite portions of infinite planes; the labels identify the equations in their original order.       An Inconsistent System   Solve the system        The last row says which is impossible, and hence the system is inconsistent (no solution).   Each pair of planes intersects in a line, but the three planes have no common point. A solution must satisfy all three equations at once. Switch any one plane off and a dashed line of common solutions of the other two appears; switch it back on and the line pierces the third plane nowhere. (Rotate to look along the three parallel dashed lines.) The labels identify the equations in their original order.       Recognizing an Inconsistent System  In general, a system is inconsistent exactly when the row-echelon form of its augmented matrix has a row of the form with .   Row reduction detects every inconsistent system in this one way. Geometrically, however, three planes can fail to have a common point in visibly different ways.   Three Ways to Have No Common Point   Each of the following systems is inconsistent. For each one, row reduce far enough to exhibit the contradictory row, and then describe how the three planes are placed relative to one another.                     (a) Two replacements clear the first column, and one more tidies up: The second row says . Dividing the second equation by and the third by shows what happened: the three equations ask the same expression to equal , , and . These are three parallel planes .   The three planes of part (a) are parallel. There are no dashed lines, because no two of the planes meet: switch any one plane off, and the other two still have no common point. Rotate the picture until the planes are seen edge-on, as three parallel lines.    (b) Here and the last row says . The first two planes are parallel, as in (a). The coefficients of the third equation are not a multiple of , so the third plane is parallel to neither of them: it cuts each of them in a line. This is two parallel planes crossed by a third .   The parallel planes and of part (b) never meet, and crosses each of them in a dashed line. Switch or off and the two remaining equations have a whole line of common solutions; switch off and the system is still inconsistent.    (c) Finally, and the last row says . This time no two of the coefficient lists and and are multiples of one another, so no two of the planes are parallel: every pair of planes meets in a line, but the three lines never meet . This is also the configuration drawn in .   No two of the planes of part (c) are parallel. Each pair meets in a dashed line, but the three lines are parallel and different. Switch any one plane off and the other two share a line. Rotate to look along the dashed lines: the planes then appear as the three sides of a triangle.    The three echelon forms look alike. To tell the configurations apart, compare the coefficient lists of the original equations: all three proportional in (a), exactly two proportional in (b), and no two proportional in (c).    These three pictures have one feature in common, and it lets us draw all of them in the plane. When a system of three equations in three unknowns is inconsistent, the contradictory row uses up one of the three rows, so the coefficient columns contain at most two pivots. Replace every constant term by : the new system has the same coefficient columns, hence a free variable, hence a solution other than . Moving a point by any multiple of changes none of the three left-hand sides. So each plane contains, along with any of its points, the entire line through that point in this one direction; in part (c), for instance, the direction is . Looking along that direction we see every plane edge-on, as a line, and every line in which two planes meet end-on, as a point. shows the three views.   The three configurations of , each seen edge-on along a direction in which all three planes run. The planes , , appear as lines; a dot marks a line in which two planes meet, seen end-on. In no picture do all three lines pass through one point. Rotating the interactive figures of the example brings each of them into its view here.    Three parallel planes.   Three parallel lines labeled P1, P2, P3 that never cross.         P_3  P_1  P_2                Two parallel planes crossed by a third.   Two parallel lines P1 and P2 crossed by a third line P3 at two separate marked points.           P_1  P_2  P_3                  Each pair of planes meets, but in three different parallel lines.   Three lines P1, P2, P3 forming a triangle, with the three corners marked; no point lies on all three lines.            P_1  P_2  P_3                     A System with Infinitely Many Solutions   Solve the system     After ordering the variables as in each equation,   Columns and are pivot columns, so and are basic variables, whereas is a free variable. Setting , the two nonzero rows read and therefore the solution set in parametric form is    All three planes contain the line , , . Every point on this line solves all three equations: move the parameter slider to slide a point along the line and watch all three equation checks stay true. Switching any one plane off changes nothing about the solution set the third equation was redundant. The drawing shows finite portions of infinite planes; the labels identify the equations in their original order.      The pattern is now clear, and it is worth recording as a theorem, since it is the main result of the chapter.   Existence and Uniqueness of Solutions   Let a system of linear equations have augmented matrix , and let be a row-echelon form of .    Existence. The system is consistent if and only if has no row of the form with ; equivalently, if and only if the augmented column is not a pivot column.     Uniqueness. If the system is consistent, then it has a unique solution when there are no free variables, and infinitely many solutions when there is at least one free variable one parameter for each free variable.       A row with stands for the equation , which no values of the variables can satisfy, so a system whose echelon form contains such a row is inconsistent. Conversely, suppose there is no such row. Then every nonzero row of has its leading entry in a variable column, and the backward phase of carries to a reduced row-echelon matrix in which each basic variable appears, with coefficient , in exactly one equation, and in no other. Assign arbitrary values to the free variables; each equation then determines the value of its basic variable. This produces a solution, so the system is consistent. That proves existence.  For uniqueness, the same description shows that the solutions are in one-to-one correspondence with the choices of values for the free variables. If there are no free variables there is exactly one choice, hence one solution. If there is at least one free variable, it can take infinitely many values, each giving a different solution.    The theorem explains, from the point of view of the algorithm, the trichotomy of : a system has no solution, one solution, or infinitely many, and nothing in between. It also has a useful consequence that can be read off before any computation: a consistent system with more unknowns than equations has infinitely many solutions . For there is at most one pivot per row, hence at most basic variables in a system of equations, and when at least of the variables must be free. We will meet this consequence again when we study homogeneous systems in the next chapter.   Row reduce it yourself. In you choose every elementary row operation, and the figure does only the arithmetic, exactly, with fractions; it never suggests a step. Redo with it. Then press Reset and reduce the same matrix again with a different order of operations, starting, for instance, with an interchange. The row-echelon matrices you pass through may differ from the first time, as warns. Compare the two reduced row-echelon matrices you end with, and explain what you see using .   Choose Interchange, Scaling, or Replacement, pick the rows, and type the scalar , an integer or a fraction (type as -2\/3 ). The history records each step as , , or ; Undo takes back the last step and Reset returns to the starting matrix. The figure says when the matrix reaches row-echelon form and when it reaches reduced row-echelon form, marks the pivots, and then asks you to classify the system using . The menu holds the systems of , , and ; you can also enter an augmented matrix of your own.     Open the stepper on its own.     Systems Depending on Parameters  A parameter can play two different roles. In a solution formula such as , it describes the different solutions of one fixed system. Here, instead specify the equations themselves: choosing their values selects a particular system. Treat them as fixed constants while solving, and check when an expression is zero before dividing by it.   Conditions on the Coefficients   Find all values of , and (or conditions on , and ) so that the system has (i) a unique solution, (ii) no solutions, and (iii) infinitely many solutions. In (i) and (iii), find the solution(s).    Row reduce the augmented matrix, treating , , as constants: Everything now hinges on the entry .   Case (I): , i.e., . We may divide the third row by and continue. Writing for brevity, Hence when , there is a unique solution:    Case (II): and . The row-echelon matrix is whose last row asserts . Then the system has no solution.   Case (III): and . Now the last row is entirely zero, and is a free variable, so the system has infinitely many solutions. Setting , the second row gives , so , and the first row gives The solution set in parametric form is   In summary: the system has a unique solution when , no solution when and , and infinitely many solutions when and .     "
},
{
  "id": "alg-row-reduction",
  "level": "2",
  "url": "sec-row-reduction.html#alg-row-reduction",
  "type": "Algorithm",
  "number": "1.38",
  "title": "The Row Reduction Algorithm.",
  "body": " The Row Reduction Algorithm     Starting with the whole matrix, choose the leftmost column containing a nonzero entry among the remaining rows. If all remaining rows are zero, the forward phase is finished.  Interchange rows if necessary to put a nonzero entry of that column in the top remaining row. This entry is the next pivot.  Use row replacements to create zeros below the pivot.  Continue with the rows strictly below the pivot row and the columns strictly to the right of the pivot column. Repeat steps 1 3 until no rows or columns remain, or the remaining rows are zero. The matrix is now in row-echelon form.  Beginning with the rightmost pivot and working left, divide each pivot row by its pivot to make it , then use row replacements to create zeros above it. The result is reduced row-echelon form.     "
},
{
  "id": "rem-forward-backward",
  "level": "2",
  "url": "sec-row-reduction.html#rem-forward-backward",
  "type": "Remark",
  "number": "1.39",
  "title": "The Forward Phase and the Backward Phase.",
  "body": " The Forward Phase and the Backward Phase  Note that steps 1 4 will produce a row-echelon matrix, and step 5 will convert it to a reduced row-echelon matrix:    Steps 1 4: the forward phase , to obtain a row-echelon form (REF).     Step 5: the backward phase , to obtain the reduced row-echelon form (RREF).   The forward phase involves choices which nonzero entry to swap into the pivot row, for instance and different choices produce different row-echelon matrices. The backward phase removes all such differences: by , everyone who row reduces the same matrix arrives at the same reduced row-echelon form.  "
},
{
  "id": "eg-unique-solution",
  "level": "2",
  "url": "sec-row-reduction.html#eg-unique-solution",
  "type": "Example",
  "number": "1.40",
  "title": "A System with a Unique Solution.",
  "body": " A System with a Unique Solution   Solve the system     First rewrite each equation with the variables in the order and form the augmented matrix. The forward phase gives which is a row-echelon matrix.  Now the backward phase: a reduced row-echelon matrix.  Reading off the rows, a unique solution. Every column of the coefficient matrix is a pivot column, so there are no free variables.   The three planes meet at exactly one point, , the unique solution. Drag the picture (or use the camera sliders) to rotate it, and switch planes off to see that any two of them meet in a whole dashed line: it is the third equation that cuts the line down to a point. The drawing shows finite portions of infinite planes; the labels identify the equations in their original order.     "
},
{
  "id": "eg-no-solution-rr",
  "level": "2",
  "url": "sec-row-reduction.html#eg-no-solution-rr",
  "type": "Example",
  "number": "1.42",
  "title": "An Inconsistent System.",
  "body": " An Inconsistent System   Solve the system        The last row says which is impossible, and hence the system is inconsistent (no solution).   Each pair of planes intersects in a line, but the three planes have no common point. A solution must satisfy all three equations at once. Switch any one plane off and a dashed line of common solutions of the other two appears; switch it back on and the line pierces the third plane nowhere. (Rotate to look along the three parallel dashed lines.) The labels identify the equations in their original order.     "
},
{
  "id": "rem-inconsistency-test",
  "level": "2",
  "url": "sec-row-reduction.html#rem-inconsistency-test",
  "type": "Remark",
  "number": "1.44",
  "title": "Recognizing an Inconsistent System.",
  "body": " Recognizing an Inconsistent System  In general, a system is inconsistent exactly when the row-echelon form of its augmented matrix has a row of the form with .  "
},
{
  "id": "eg-inconsistent-configurations",
  "level": "2",
  "url": "sec-row-reduction.html#eg-inconsistent-configurations",
  "type": "Example",
  "number": "1.45",
  "title": "Three Ways to Have No Common Point.",
  "body": " Three Ways to Have No Common Point   Each of the following systems is inconsistent. For each one, row reduce far enough to exhibit the contradictory row, and then describe how the three planes are placed relative to one another.                     (a) Two replacements clear the first column, and one more tidies up: The second row says . Dividing the second equation by and the third by shows what happened: the three equations ask the same expression to equal , , and . These are three parallel planes .   The three planes of part (a) are parallel. There are no dashed lines, because no two of the planes meet: switch any one plane off, and the other two still have no common point. Rotate the picture until the planes are seen edge-on, as three parallel lines.    (b) Here and the last row says . The first two planes are parallel, as in (a). The coefficients of the third equation are not a multiple of , so the third plane is parallel to neither of them: it cuts each of them in a line. This is two parallel planes crossed by a third .   The parallel planes and of part (b) never meet, and crosses each of them in a dashed line. Switch or off and the two remaining equations have a whole line of common solutions; switch off and the system is still inconsistent.    (c) Finally, and the last row says . This time no two of the coefficient lists and and are multiples of one another, so no two of the planes are parallel: every pair of planes meets in a line, but the three lines never meet . This is also the configuration drawn in .   No two of the planes of part (c) are parallel. Each pair meets in a dashed line, but the three lines are parallel and different. Switch any one plane off and the other two share a line. Rotate to look along the dashed lines: the planes then appear as the three sides of a triangle.    The three echelon forms look alike. To tell the configurations apart, compare the coefficient lists of the original equations: all three proportional in (a), exactly two proportional in (b), and no two proportional in (c).   "
},
{
  "id": "fig-inconsistent-edge-on",
  "level": "2",
  "url": "sec-row-reduction.html#fig-inconsistent-edge-on",
  "type": "Figure",
  "number": "1.49",
  "title": "",
  "body": " The three configurations of , each seen edge-on along a direction in which all three planes run. The planes , , appear as lines; a dot marks a line in which two planes meet, seen end-on. In no picture do all three lines pass through one point. Rotating the interactive figures of the example brings each of them into its view here.    Three parallel planes.   Three parallel lines labeled P1, P2, P3 that never cross.         P_3  P_1  P_2                Two parallel planes crossed by a third.   Two parallel lines P1 and P2 crossed by a third line P3 at two separate marked points.           P_1  P_2  P_3                  Each pair of planes meets, but in three different parallel lines.   Three lines P1, P2, P3 forming a triangle, with the three corners marked; no point lies on all three lines.            P_1  P_2  P_3                   "
},
{
  "id": "eg-infinitely-many-rr",
  "level": "2",
  "url": "sec-row-reduction.html#eg-infinitely-many-rr",
  "type": "Example",
  "number": "1.50",
  "title": "A System with Infinitely Many Solutions.",
  "body": " A System with Infinitely Many Solutions   Solve the system     After ordering the variables as in each equation,   Columns and are pivot columns, so and are basic variables, whereas is a free variable. Setting , the two nonzero rows read and therefore the solution set in parametric form is    All three planes contain the line , , . Every point on this line solves all three equations: move the parameter slider to slide a point along the line and watch all three equation checks stay true. Switching any one plane off changes nothing about the solution set the third equation was redundant. The drawing shows finite portions of infinite planes; the labels identify the equations in their original order.     "
},
{
  "id": "rem-free-variables-count",
  "level": "2",
  "url": "sec-row-reduction.html#rem-free-variables-count",
  "type": "Theorem",
  "number": "1.52",
  "title": "Existence and Uniqueness of Solutions.",
  "body": " Existence and Uniqueness of Solutions   Let a system of linear equations have augmented matrix , and let be a row-echelon form of .    Existence. The system is consistent if and only if has no row of the form with ; equivalently, if and only if the augmented column is not a pivot column.     Uniqueness. If the system is consistent, then it has a unique solution when there are no free variables, and infinitely many solutions when there is at least one free variable one parameter for each free variable.       A row with stands for the equation , which no values of the variables can satisfy, so a system whose echelon form contains such a row is inconsistent. Conversely, suppose there is no such row. Then every nonzero row of has its leading entry in a variable column, and the backward phase of carries to a reduced row-echelon matrix in which each basic variable appears, with coefficient , in exactly one equation, and in no other. Assign arbitrary values to the free variables; each equation then determines the value of its basic variable. This produces a solution, so the system is consistent. That proves existence.  For uniqueness, the same description shows that the solutions are in one-to-one correspondence with the choices of values for the free variables. If there are no free variables there is exactly one choice, hence one solution. If there is at least one free variable, it can take infinitely many values, each giving a different solution.   "
},
{
  "id": "fig-row-reduction-stepper",
  "level": "2",
  "url": "sec-row-reduction.html#fig-row-reduction-stepper",
  "type": "Figure",
  "number": "1.53",
  "title": "",
  "body": " Choose Interchange, Scaling, or Replacement, pick the rows, and type the scalar , an integer or a fraction (type as -2\/3 ). The history records each step as , , or ; Undo takes back the last step and Reset returns to the starting matrix. The figure says when the matrix reaches row-echelon form and when it reaches reduced row-echelon form, marks the pivots, and then asks you to classify the system using . The menu holds the systems of , , and ; you can also enter an augmented matrix of your own.   "
},
{
  "id": "eg-parameters-abc",
  "level": "2",
  "url": "sec-row-reduction.html#eg-parameters-abc",
  "type": "Example",
  "number": "1.54",
  "title": "Conditions on the Coefficients.",
  "body": " Conditions on the Coefficients   Find all values of , and (or conditions on , and ) so that the system has (i) a unique solution, (ii) no solutions, and (iii) infinitely many solutions. In (i) and (iii), find the solution(s).    Row reduce the augmented matrix, treating , , as constants: Everything now hinges on the entry .   Case (I): , i.e., . We may divide the third row by and continue. Writing for brevity, Hence when , there is a unique solution:    Case (II): and . The row-echelon matrix is whose last row asserts . Then the system has no solution.   Case (III): and . Now the last row is entirely zero, and is a free variable, so the system has infinitely many solutions. Setting , the second row gives , so , and the first row gives The solution set in parametric form is   In summary: the system has a unique solution when , no solution when and , and infinitely many solutions when and .   "
},
{
  "id": "sec-polynomial-interpolation",
  "level": "1",
  "url": "sec-polynomial-interpolation.html",
  "type": "Section",
  "number": "1.5",
  "title": "A First Application: Polynomial Interpolation",
  "body": " A First Application: Polynomial Interpolation   When studying a set of data that relates two variables and , it is often useful to find a polynomial that fits the data, that is, a polynomial whose graph passes exactly through every data point. Once such a polynomial is found, it can be used to estimate -values at points where no data was collected. Finding this polynomial may sound like a new kind of problem, but it is not: as we are about to see, it is a system of linear equations in disguise, and the row reduction algorithm ( ) solves it.  Suppose we are given data points where the are distinct, and we look for a polynomial of degree at most satisfying for . The unknowns here are the coefficients , not : each condition substitutes a known number into , and so becomes a linear equation in . Imposing all conditions produces a system of linear equations in the unknown coefficients.    A Parabola Through Three Points   Find a polynomial of degree at most two whose graph passes through the points , and , and use it to estimate the value of .    We look for Substituting the three data points gives three linear equations in the unknowns , , :   We row reduce the augmented matrix:   Therefore , , , and As a check, , , and , as required. Finally, the estimate at is     Nothing in this method depended on having three points: any number of data points, and any degree of polynomial, can be handled in the same way.   The Interpolation Procedure  To fit a polynomial through the data points with distinct :   Write down with unknown coefficients .    Substitute each data point: the condition gives one linear equation in the coefficients, for a total of equations in unknowns.    Form the augmented matrix of the system and row reduce it, following .    Read off and write down . To estimate the -value at a point not in the data, evaluate there.       Polynomial Interpolation   Given data points with the distinct, there is a unique polynomial of degree at most such that for . The polynomial is called the interpolating polynomial for the data points.     Uniqueness. Suppose and are two polynomials of degree at most that both pass through the data. Their difference is again a polynomial of degree at most , and for each of the distinct numbers . But a nonzero polynomial of degree at most has at most roots. So is the zero polynomial, that is, .   Existence. We postpone this half. It will follow from uniqueness once we have the Invertible Matrix Theorem, in the chapter on matrix algebra: for a system with as many equations as unknowns, if the solution is unique whenever one exists, then one always exists.    In the language of this chapter, the theorem says that the augmented matrix produced by the procedure of always row reduces without an inconsistent row and without a free variable (compare ): its reduced row-echelon form has a pivot in every variable column. Its hypotheses matter. The must be distinct (two different -values at the same are impossible to fit), and the degree bound is what makes the number of unknowns match the number of equations. Let us apply the theorem to a larger example.   A Cubic Through Four Points   Find the interpolating polynomial for the data points , , and , and use it to estimate the value of .    With four data points we look for a polynomial of degree at most three, Substituting the four points,   The augmented matrix is and row reduction (left as an exercise in following ) brings it to   Therefore , , , , and the interpolating polynomial is Here , so the polynomial has no quadratic term. Its degree is still three because the cubic coefficient is nonzero. For other data, the highest coefficients can vanish and the degree can be less than . The estimate is     The next example changes a single measurement and follows its effect through the whole calculation, so that the data decide the degree of the polynomial rather than the other way around.   Letting One Measurement Vary   Replace the last data point of by , where is a real number.  Find the polynomial of degree at most three through , , , and .  For which can the same four points be fit by a polynomial of degree at most two? What is the actual degree in that case?  A fifth measurement is taken. Find the condition on and for a polynomial of degree at most three to pass through all five points.  Express the estimate in terms of , and recover the value of at .      (a) The augmented matrix is the one of with last entry in place of . Treating as a constant, Back substitution gives , , , and , so At this is , as before. Notice that for every  : the missing quadratic term in is forced by the first three data points alone.  (b) The fit has degree at most two exactly when , that is, when . Then , which has degree : the four points , , , lie on a line. For every other the degree is exactly three. promises degree at most  ; whether the degree is lower is decided by the data.  (c) Now there are five equations in the four unknowns . The first four already force the polynomial to be , by the uniqueness in , so the system is consistent exactly when . Since the condition is . In matrix terms, row reducing the augmented matrix leaves a last row , which is a contradiction unless . For the original data, , the fifth point must be .  (d) Substituting , which equals at . The estimate depends linearly on the measured value: each unit change in moves by .     A caution. Passing through every data point does not guarantee accurate estimates between or beyond the data points. An interpolating polynomial can oscillate between the measurements and can grow rapidly outside their interval. The ten-point example in the Sage activity below makes this vivid: all ten measured -values lie between and , yet the degree-nine polynomial through them has and , just one unit beyond the data on either side. Treat values away from the measured points as predictions that need independent checking, and see item 1 of the activity to watch it happen.   An activity in Sage. We close with a computer activity. Each block of code below is an interactive Sage cell : press Evaluate to run it in your browser. The cells share their variables, so run them in order. First, let us hand the row reduction of  the one we left as an exercise to Sage. The command matrix(QQ, [...]) enters the augmented matrix row by row; QQ tells Sage to use exact rational arithmetic, so fractions remain exact. The command .rref() returns the reduced row-echelon form.   The result is exactly the reduced matrix stated in the example, so , , , , and . Now let us see the interpolation. The cell below draws the graph of together with the four data points; the command plot draws the curve on the interval , and points marks the data.   The curve passes exactly through every one of the four data points (marked in wine), which is precisely what means.  Let us be honest, though: a system of four equations can still be row reduced by hand, so the computer has not yet earned its keep. Now suppose an experiment produces ten measurements, By there is exactly one polynomial of degree at most nine through these points, and finding it means solving ten equations in the ten unknowns . Row reducing a augmented matrix by hand is out of the question but it is no harder for Sage than the one. Rather than typing all entries, we let Sage build the matrix for us: for each data point , the corresponding row is , which the comprehension [xi^j for j in range(n)] + [yi] produces.   The last column of the reduced matrix holds the coefficients, and they are fractions like and  imagine meeting those in a hand computation. Rather than copying them over, we let Sage read off the last column with .column(n) , assemble the polynomial, and draw it through the data.   One degree-nine polynomial, threading all ten points exactly and notice how it wiggles between them to manage it. Now make the activity your own:   Change the plot interval of the ten-point graph to  just one unit beyond the data on each side and watch what the polynomial does. Evaluate p(10) and p(-1) to confirm the values and quoted in the caution above. This is extrapolation going wrong, in a picture.     A controlled experiment. Keep the inputs and the ten measurements, but increase only the last -value, at , by a small amount . Call the new interpolating polynomial .   Before computing anything, predict: at which of the ten measured inputs can the fitted value change, and by how much?    Take : in the ten-point cell, replace (9, 5) by (9, 51\/10) , so that the arithmetic stays exact, and re-run that cell and the one after it. The cells now define the new polynomial (still named p in the code). Evaluate it at and at , and compare with the original values and .     Stretch. Without computing any new coefficients, explain why (What are the roots of , and what is its value at ?) Use the formula to predict and for every , and explain what it says about how sensitive the interpolating polynomial is outside the measured interval.        "
},
{
  "id": "eg-interpolation-quadratic",
  "level": "2",
  "url": "sec-polynomial-interpolation.html#eg-interpolation-quadratic",
  "type": "Example",
  "number": "1.55",
  "title": "A Parabola Through Three Points.",
  "body": " A Parabola Through Three Points   Find a polynomial of degree at most two whose graph passes through the points , and , and use it to estimate the value of .    We look for Substituting the three data points gives three linear equations in the unknowns , , :   We row reduce the augmented matrix:   Therefore , , , and As a check, , , and , as required. Finally, the estimate at is    "
},
{
  "id": "rem-interpolation-steps",
  "level": "2",
  "url": "sec-polynomial-interpolation.html#rem-interpolation-steps",
  "type": "Remark",
  "number": "1.56",
  "title": "The Interpolation Procedure.",
  "body": " The Interpolation Procedure  To fit a polynomial through the data points with distinct :   Write down with unknown coefficients .    Substitute each data point: the condition gives one linear equation in the coefficients, for a total of equations in unknowns.    Form the augmented matrix of the system and row reduce it, following .    Read off and write down . To estimate the -value at a point not in the data, evaluate there.     "
},
{
  "id": "thm-interpolating-polynomial",
  "level": "2",
  "url": "sec-polynomial-interpolation.html#thm-interpolating-polynomial",
  "type": "Theorem",
  "number": "1.57",
  "title": "Polynomial Interpolation.",
  "body": " Polynomial Interpolation   Given data points with the distinct, there is a unique polynomial of degree at most such that for . The polynomial is called the interpolating polynomial for the data points.     Uniqueness. Suppose and are two polynomials of degree at most that both pass through the data. Their difference is again a polynomial of degree at most , and for each of the distinct numbers . But a nonzero polynomial of degree at most has at most roots. So is the zero polynomial, that is, .   Existence. We postpone this half. It will follow from uniqueness once we have the Invertible Matrix Theorem, in the chapter on matrix algebra: for a system with as many equations as unknowns, if the solution is unique whenever one exists, then one always exists.   "
},
{
  "id": "eg-interpolation-cubic",
  "level": "2",
  "url": "sec-polynomial-interpolation.html#eg-interpolation-cubic",
  "type": "Example",
  "number": "1.58",
  "title": "A Cubic Through Four Points.",
  "body": " A Cubic Through Four Points   Find the interpolating polynomial for the data points , , and , and use it to estimate the value of .    With four data points we look for a polynomial of degree at most three, Substituting the four points,   The augmented matrix is and row reduction (left as an exercise in following ) brings it to   Therefore , , , , and the interpolating polynomial is Here , so the polynomial has no quadratic term. Its degree is still three because the cubic coefficient is nonzero. For other data, the highest coefficients can vanish and the degree can be less than . The estimate is    "
},
{
  "id": "eg-interpolation-parameter",
  "level": "2",
  "url": "sec-polynomial-interpolation.html#eg-interpolation-parameter",
  "type": "Example",
  "number": "1.59",
  "title": "Letting One Measurement Vary.",
  "body": " Letting One Measurement Vary   Replace the last data point of by , where is a real number.  Find the polynomial of degree at most three through , , , and .  For which can the same four points be fit by a polynomial of degree at most two? What is the actual degree in that case?  A fifth measurement is taken. Find the condition on and for a polynomial of degree at most three to pass through all five points.  Express the estimate in terms of , and recover the value of at .      (a) The augmented matrix is the one of with last entry in place of . Treating as a constant, Back substitution gives , , , and , so At this is , as before. Notice that for every  : the missing quadratic term in is forced by the first three data points alone.  (b) The fit has degree at most two exactly when , that is, when . Then , which has degree : the four points , , , lie on a line. For every other the degree is exactly three. promises degree at most  ; whether the degree is lower is decided by the data.  (c) Now there are five equations in the four unknowns . The first four already force the polynomial to be , by the uniqueness in , so the system is consistent exactly when . Since the condition is . In matrix terms, row reducing the augmented matrix leaves a last row , which is a contradiction unless . For the original data, , the fifth point must be .  (d) Substituting , which equals at . The estimate depends linearly on the measured value: each unit change in moves by .   "
},
{
  "id": "p-interpolation-caution",
  "level": "2",
  "url": "sec-polynomial-interpolation.html#p-interpolation-caution",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "A caution. "
},
{
  "id": "sec-polynomial-interpolation-12",
  "level": "2",
  "url": "sec-polynomial-interpolation.html#sec-polynomial-interpolation-12",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "An activity in Sage. Sage cell Evaluate "
},
{
  "id": "sec-further-applications",
  "level": "1",
  "url": "sec-further-applications.html",
  "type": "Section",
  "number": "1.6",
  "title": "Further Applications: Heat, Levers, Triangles, and Magic Squares",
  "body": " Further Applications: Heat, Levers, Triangles, and Magic Squares   Polynomial interpolation was our first example of a problem that becomes a system of linear equations once the right unknowns have been named. This section collects four more, from physics, geometry, and recreational mathematics. In each of them the real work is the modeling: deciding what the unknowns are and translating the problem into equations. After that, the row reduction algorithm ( ) takes over.  Each example also carries a lesson about reading the answer. Row reduction describes every solution of the linear system, and it knows nothing else about the problem. Whether a solution makes sense a weight must be positive, the entries of a magic square must be different whole numbers is a separate question, and it is ours to ask.    Temperatures on a Plate  A thin square metal plate is insulated on both faces, and each of its four edges is held at a constant temperature. After a while the temperature at every point of the plate stops changing, and we would like to know these equilibrium temperatures. A simple model replaces the plate by a grid of points and uses the following rule.   The Averaging Rule   At equilibrium, the temperature at each interior grid point is the average of the temperatures at its four nearest grid points: the ones directly above it, below it, to its left, and to its right.     A square plate whose edges are held at , , , and , with a grid of four interior points. Each interior point has two neighbors on the edges and two neighbors among the other interior points.   A square plate with a two-by-two grid of interior points labeled x1, x2 in the top row and x3, x4 in the bottom row; the top edge is at 80 degrees, the right edge at 60, the bottom edge at 40, and the left edge at 20.                80^\\circ      60^\\circ      40^\\circ      20^\\circ   x_1  x_2  x_3  x_4                       Four Temperatures on a Square Plate   The plate in carries a grid with four interior points, whose equilibrium temperatures are unknown. The top edge is held at , the right edge at , the bottom edge at , and the left edge at . Use the averaging rule to find the four temperatures.    The upper left point has the top edge above it, the left edge to its left, and the interior points with temperatures and to its right and below it. The other three points are similar, and the averaging rule gives one equation for each interior point: Multiplying each equation by and collecting the unknowns on the left puts the system in standard form:   Now row reduce. A little planning keeps fractions out of the forward phase. (When two operations are attached to one arrow, the upper one is performed first.) There are four pivots and no free variables, so the solution is unique. Back substitution gives   The equilibrium temperatures are , , , and . As a check, the neighbors of the upper right point average to . The answer is also plausible. All four values lie between the coldest edge and the warmest, as they must, since an average never falls outside the range of the numbers averaged. The warmest interior point, , is the one next to the two warmest edges, and the coolest, , is next to the two coolest.    Four grid points give only a rough picture of the plate. A finer grid gives a better one, at a price: with interior points in each direction there are unknowns and equations. Nobody solves such a system by hand, but the algorithm is the same, and this is the kind of problem for which it was designed. Notice also that every equation, however fine the grid, involves at most five of the unknowns.    Balancing Levers  A lever is a rigid bar that is free to turn about one of its points, the pivot. Archimedes found the rule that decides when it stays level.   The Law of the Lever   Two weights hanging from a lever, on opposite sides of the pivot, balance exactly when the products are equal on the two sides.     A mobile made of three levers. The numbers above each bar are the distances from that bar's pivot to the points where its loads hang.   A hanging mobile: a main bar suspended from the ceiling with arms of length 4 and 3; from its left end hangs a bar with arms 1 and 2 carrying weights w1 and w2, and from its right end hangs a bar with arms 1 and 3 carrying weights w3 and w4.           4  3       1  2       1  3      w_1      w_2      w_3      w_4                     A Mobile That Balances   The mobile in consists of three levers. The main bar hangs from the ceiling, and two smaller bars hang from its ends, at distances and from its pivot. The left bar carries weights and at distances and from its pivot, and the right bar carries weights and at distances and from its pivot. The bars and strings are light enough to ignore.  Find all weights for which all three levers balance.  Find the weights if the whole mobile is to weigh ounces.  Can the mobile balance with four equal weights?      (a) The law of the lever gives one equation for each bar. For the left bar, , and for the right bar, . Each end of the main bar carries the total weight hanging below it, so the main bar balances when . In standard form, and row reduction gives The variable is free. Setting , The linear system has a solution for every real , but a weight must be positive, so the mobile balances exactly when . We could have predicted infinitely many solutions from : there are more unknowns than equations, and the system is consistent because the empty mobile, with every weight zero, is a solution. It also makes physical sense. Doubling every weight doubles both sides of each balance equation, so only the proportions matter.  (b) The total weight is , so and : the weights are , , , and ounces. In terms of the system, we have added a fourth equation, , and the solution is now unique.  (c) No. Equal weights would require , that is, , which forces . With these distances, the only way to have four equal weights is to have no weights at all.      The Law of Cosines  In a triangle with sides , , , let , , be the angles opposite those sides, as in . The perpendicular from the vertex meets the opposite side at a point and cuts that side into two pieces. The two right triangles in the figure show that the pieces have lengths and , so . Dropping perpendiculars from the other two vertices gives two more equations of the same kind: (If one of the angles is larger than , a perpendicular lands outside the triangle and one cosine is negative, but the three equations remain true.) Regard the sides as known. Then these are three linear equations in the three unknowns , , .   The perpendicular from cuts the side into pieces of lengths and . The triangle is drawn with , , ; its height is .   Triangle ABC with base BC of length a, left side c, right side b, and angles alpha at A, beta at B, gamma at C. A dashed perpendicular from A meets the base at D, dividing it into a left piece c cosine beta and a right piece b cosine gamma.           \\alpha   \\beta  \\gamma   A  B  C  D   c  b  c\\cos\\beta  b\\cos\\gamma    a                          Solving for the Cosines   Solve the three equations above for , , and in terms of the sides , , .    With the unknowns in the order , , , the augmented matrix is . Its entries are letters, and row reducing it means dividing by them. (That is legitimate here, since side lengths are positive.) A change of unknowns makes the arithmetic much friendlier. Multiply the three equations by , , and , respectively, and put The system becomes in which every coefficient is or , and There are three pivots whatever the values of , , , so the solution is unique, and no cases need to be separated. Back substitution gives and dividing by , , and ,   The first formula, rearranged, is the law of cosines : . When the last term vanishes and it becomes the Pythagorean theorem.  As a check, take the triangle of , with , , . Then , , , so The figure agrees: the pieces of the base are and , and .    A system whose coefficients contain parameters usually forces us to separate cases, as in . Here a well-chosen change of unknowns removed the parameters from the coefficients altogether. Choosing the unknowns is part of the modeling, and it is worth a moment's thought.    Magic Squares  A magic square of size is an array that contains each of the whole numbers exactly once, and in which every row, every column, and both diagonals add up to the same number. That common sum is forced. The entries add up to , and this total is shared equally among the rows, so each row adds up to . For the magic sum is .  The conditions on the sums are linear equations in the entries, so a linear system can do most of the work. The condition that the entries be the different numbers is not a linear equation, and it has to be checked separately.   No Magic Square of Size 2   Suppose that both rows, both columns, and both diagonals of add up to the same number . Show that , and conclude that there is no magic square of size .    The six conditions are six linear equations in the four unknowns , , , , with treated as a constant: The replacement turns the third equation into , and , applied to the original equations, gives . So . Then reads , so , and gives as well. Conversely, satisfies all six equations.  So this system, with more equations than unknowns, is consistent and has exactly one solution, in which all four entries are equal. A magic square of size would need the four different entries , with ; the only solution of the equations has every entry equal to . The linear system has a solution, but the problem does not.     Completing a Magic Square of Size 3   Find all magic squares of size whose top row is .    Name the six unknown entries: The top row already adds up to . The other two rows, the three columns, and the two diagonals give seven equations in the six unknowns: (For instance, the first column gives , and the diagonal from the upper left gives .) More equations than unknowns does not by itself mean that there are no solutions, and it is worth looking at the equations before reducing a augmented matrix. Three of them express , , and through : Substituting into gives , so . Then , , , and the first and third columns give and .  One equation, , was never used. It holds, since , so the system is consistent, with the unique solution The seventh equation was redundant: the reduced row-echelon form of the augmented matrix, computed in the Sage cell below, has six pivots and one zero row.  It remains to check the condition that the equations could not see. The entries are the numbers through , each used once. So there is exactly one magic square with this top row.    The cell below row reduces the augmented matrix of the seven equations, with the unknowns in the order . Change the last column to try a different top row.    "
},
{
  "id": "prin-averaging-rule",
  "level": "2",
  "url": "sec-further-applications.html#prin-averaging-rule",
  "type": "Principle",
  "number": "1.60",
  "title": "The Averaging Rule.",
  "body": " The Averaging Rule   At equilibrium, the temperature at each interior grid point is the average of the temperatures at its four nearest grid points: the ones directly above it, below it, to its left, and to its right.   "
},
{
  "id": "fig-heat-plate",
  "level": "2",
  "url": "sec-further-applications.html#fig-heat-plate",
  "type": "Figure",
  "number": "1.61",
  "title": "",
  "body": " A square plate whose edges are held at , , , and , with a grid of four interior points. Each interior point has two neighbors on the edges and two neighbors among the other interior points.   A square plate with a two-by-two grid of interior points labeled x1, x2 in the top row and x3, x4 in the bottom row; the top edge is at 80 degrees, the right edge at 60, the bottom edge at 40, and the left edge at 20.                80^\\circ      60^\\circ      40^\\circ      20^\\circ   x_1  x_2  x_3  x_4                     "
},
{
  "id": "eg-heat-plate",
  "level": "2",
  "url": "sec-further-applications.html#eg-heat-plate",
  "type": "Example",
  "number": "1.62",
  "title": "Four Temperatures on a Square Plate.",
  "body": " Four Temperatures on a Square Plate   The plate in carries a grid with four interior points, whose equilibrium temperatures are unknown. The top edge is held at , the right edge at , the bottom edge at , and the left edge at . Use the averaging rule to find the four temperatures.    The upper left point has the top edge above it, the left edge to its left, and the interior points with temperatures and to its right and below it. The other three points are similar, and the averaging rule gives one equation for each interior point: Multiplying each equation by and collecting the unknowns on the left puts the system in standard form:   Now row reduce. A little planning keeps fractions out of the forward phase. (When two operations are attached to one arrow, the upper one is performed first.) There are four pivots and no free variables, so the solution is unique. Back substitution gives   The equilibrium temperatures are , , , and . As a check, the neighbors of the upper right point average to . The answer is also plausible. All four values lie between the coldest edge and the warmest, as they must, since an average never falls outside the range of the numbers averaged. The warmest interior point, , is the one next to the two warmest edges, and the coolest, , is next to the two coolest.   "
},
{
  "id": "prin-law-of-the-lever",
  "level": "2",
  "url": "sec-further-applications.html#prin-law-of-the-lever",
  "type": "Principle",
  "number": "1.63",
  "title": "The Law of the Lever.",
  "body": " The Law of the Lever   Two weights hanging from a lever, on opposite sides of the pivot, balance exactly when the products are equal on the two sides.   "
},
{
  "id": "fig-lever-mobile",
  "level": "2",
  "url": "sec-further-applications.html#fig-lever-mobile",
  "type": "Figure",
  "number": "1.64",
  "title": "",
  "body": " A mobile made of three levers. The numbers above each bar are the distances from that bar's pivot to the points where its loads hang.   A hanging mobile: a main bar suspended from the ceiling with arms of length 4 and 3; from its left end hangs a bar with arms 1 and 2 carrying weights w1 and w2, and from its right end hangs a bar with arms 1 and 3 carrying weights w3 and w4.           4  3       1  2       1  3      w_1      w_2      w_3      w_4                   "
},
{
  "id": "eg-lever-mobile",
  "level": "2",
  "url": "sec-further-applications.html#eg-lever-mobile",
  "type": "Example",
  "number": "1.65",
  "title": "A Mobile That Balances.",
  "body": " A Mobile That Balances   The mobile in consists of three levers. The main bar hangs from the ceiling, and two smaller bars hang from its ends, at distances and from its pivot. The left bar carries weights and at distances and from its pivot, and the right bar carries weights and at distances and from its pivot. The bars and strings are light enough to ignore.  Find all weights for which all three levers balance.  Find the weights if the whole mobile is to weigh ounces.  Can the mobile balance with four equal weights?      (a) The law of the lever gives one equation for each bar. For the left bar, , and for the right bar, . Each end of the main bar carries the total weight hanging below it, so the main bar balances when . In standard form, and row reduction gives The variable is free. Setting , The linear system has a solution for every real , but a weight must be positive, so the mobile balances exactly when . We could have predicted infinitely many solutions from : there are more unknowns than equations, and the system is consistent because the empty mobile, with every weight zero, is a solution. It also makes physical sense. Doubling every weight doubles both sides of each balance equation, so only the proportions matter.  (b) The total weight is , so and : the weights are , , , and ounces. In terms of the system, we have added a fourth equation, , and the solution is now unique.  (c) No. Equal weights would require , that is, , which forces . With these distances, the only way to have four equal weights is to have no weights at all.   "
},
{
  "id": "fig-law-of-cosines",
  "level": "2",
  "url": "sec-further-applications.html#fig-law-of-cosines",
  "type": "Figure",
  "number": "1.66",
  "title": "",
  "body": " The perpendicular from cuts the side into pieces of lengths and . The triangle is drawn with , , ; its height is .   Triangle ABC with base BC of length a, left side c, right side b, and angles alpha at A, beta at B, gamma at C. A dashed perpendicular from A meets the base at D, dividing it into a left piece c cosine beta and a right piece b cosine gamma.           \\alpha   \\beta  \\gamma   A  B  C  D   c  b  c\\cos\\beta  b\\cos\\gamma    a                        "
},
{
  "id": "eg-law-of-cosines",
  "level": "2",
  "url": "sec-further-applications.html#eg-law-of-cosines",
  "type": "Example",
  "number": "1.67",
  "title": "Solving for the Cosines.",
  "body": " Solving for the Cosines   Solve the three equations above for , , and in terms of the sides , , .    With the unknowns in the order , , , the augmented matrix is . Its entries are letters, and row reducing it means dividing by them. (That is legitimate here, since side lengths are positive.) A change of unknowns makes the arithmetic much friendlier. Multiply the three equations by , , and , respectively, and put The system becomes in which every coefficient is or , and There are three pivots whatever the values of , , , so the solution is unique, and no cases need to be separated. Back substitution gives and dividing by , , and ,   The first formula, rearranged, is the law of cosines : . When the last term vanishes and it becomes the Pythagorean theorem.  As a check, take the triangle of , with , , . Then , , , so The figure agrees: the pieces of the base are and , and .   "
},
{
  "id": "p-magic-square-definition",
  "level": "2",
  "url": "sec-further-applications.html#p-magic-square-definition",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "magic square "
},
{
  "id": "eg-magic-square-two",
  "level": "2",
  "url": "sec-further-applications.html#eg-magic-square-two",
  "type": "Example",
  "number": "1.68",
  "title": "No Magic Square of Size 2.",
  "body": " No Magic Square of Size 2   Suppose that both rows, both columns, and both diagonals of add up to the same number . Show that , and conclude that there is no magic square of size .    The six conditions are six linear equations in the four unknowns , , , , with treated as a constant: The replacement turns the third equation into , and , applied to the original equations, gives . So . Then reads , so , and gives as well. Conversely, satisfies all six equations.  So this system, with more equations than unknowns, is consistent and has exactly one solution, in which all four entries are equal. A magic square of size would need the four different entries , with ; the only solution of the equations has every entry equal to . The linear system has a solution, but the problem does not.   "
},
{
  "id": "eg-magic-square-three",
  "level": "2",
  "url": "sec-further-applications.html#eg-magic-square-three",
  "type": "Example",
  "number": "1.69",
  "title": "Completing a Magic Square of Size 3.",
  "body": " Completing a Magic Square of Size 3   Find all magic squares of size whose top row is .    Name the six unknown entries: The top row already adds up to . The other two rows, the three columns, and the two diagonals give seven equations in the six unknowns: (For instance, the first column gives , and the diagonal from the upper left gives .) More equations than unknowns does not by itself mean that there are no solutions, and it is worth looking at the equations before reducing a augmented matrix. Three of them express , , and through : Substituting into gives , so . Then , , , and the first and third columns give and .  One equation, , was never used. It holds, since , so the system is consistent, with the unique solution The seventh equation was redundant: the reduced row-echelon form of the augmented matrix, computed in the Sage cell below, has six pivots and one zero row.  It remains to check the condition that the equations could not see. The entries are the numbers through , each used once. So there is exactly one magic square with this top row.   "
},
{
  "id": "sec-vectors-in-rn",
  "level": "1",
  "url": "sec-vectors-in-rn.html",
  "type": "Section",
  "number": "2.1",
  "title": "Vectors in <span class=\"process-math\">\\(\\R^n\\)<\/span>",
  "body": " Vectors in   The columns of a matrix are objects worth studying in their own right. This section introduces them as vectors, together with the geometric picture that makes them intuitive in two and three dimensions.    Notation and Terminology   Column Vectors and     A column vector is a matrix with only one column.  denotes the set of real numbers .    denotes the set of all column vectors with two entries.     denotes the set of all column vectors with three entries.    In general, denotes the set of all column vectors with entries.       Vectors in and have convenient geometric representations as position vectors of points in the 2-dimensional plane and in 3-dimensional space, respectively.   The vector drawn as the position vector of the point .          \\vec{v}     (a,b)     a     b                  The vector drawn as the position vector of the point .        Algebra in   Addition in      If and are in , then is obtained by adding together corresponding entries of the vectors.    The zero vector in is the zero matrix, and is denoted .        Properties of Vector Addition   Let , , and be vectors in . Then the following properties hold.    (vector addition is commutative).  (vector addition is associative).  (existence of an additive identity).  (existence of an additive inverse).       Scalar Multiplication in   If is a vector in and is a scalar, then is obtained by multiplying every entry of by .     Properties of Scalar Multiplication   Let be vectors and be scalars. Then the following properties hold.    (scalar multiplication distributes over vector addition).  (scalar multiplication distributes over the addition of scalars).  (scalar multiplication is associative).  (existence of a multiplicative identity).       Adding and Scaling Vectors   Let Compute , , and .    Addition and scalar multiplication both work entry by entry:      Recovering Two Vectors from Two Combinations   Two unknown vectors and in satisfy where the vectors , and the scalar are known.     For every real , decide whether and are determined uniquely, cannot exist, or can be chosen in infinitely many ways. Give formulas in each case.    Apply your answer to , , .    Why would dividing by before separating cases lose part of the answer?        (a) Subtract the first equation from the second. By the properties in and , Everything depends on whether is zero.   Case . Multiplying by gives There is exactly one pair.   Case and . The derived equation reads , which is false. No pair exists: the two equations ask the same sum to equal two different vectors.   Case and . The two equations are the same equation. Every in is allowed, with , so there are infinitely many pairs.   (b) Here , so These are the vectors of .   (c) The factor has no meaning when . Dividing first silently discards both cases with , which are exactly the cases with no solution and with infinitely many. Entry by entry, the problem is the system , , and the three outcomes are those of .      The Geometry of Vector Addition  Let , be vectors. Then is the diagonal of the parallelogram defined by and , with the same tail as and .   The parallelogram law. The sum is one diagonal of the parallelogram; the difference is obtained by adding to , and runs from the tip of to the tip of .         \\vec{u}     \\vec{v}         \\vec{u}+\\vec{v}     \\vec{u}-\\vec{v}                   "
},
{
  "id": "def-rn",
  "level": "2",
  "url": "sec-vectors-in-rn.html#def-rn",
  "type": "Definition",
  "number": "2.1",
  "title": "Column Vectors and <span class=\"process-math\">\\(\\R^n\\)<\/span>.",
  "body": " Column Vectors and     A column vector is a matrix with only one column.  denotes the set of real numbers .    denotes the set of all column vectors with two entries.     denotes the set of all column vectors with three entries.    In general, denotes the set of all column vectors with entries.      "
},
{
  "id": "subsec-vector-notation-3",
  "level": "2",
  "url": "sec-vectors-in-rn.html#subsec-vector-notation-3",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "position vectors "
},
{
  "id": "fig-position-vector-r2",
  "level": "2",
  "url": "sec-vectors-in-rn.html#fig-position-vector-r2",
  "type": "Figure",
  "number": "2.2",
  "title": "",
  "body": " The vector drawn as the position vector of the point .          \\vec{v}     (a,b)     a     b                "
},
{
  "id": "fig-position-vector-r3",
  "level": "2",
  "url": "sec-vectors-in-rn.html#fig-position-vector-r3",
  "type": "Figure",
  "number": "2.3",
  "title": "",
  "body": " The vector drawn as the position vector of the point .     "
},
{
  "id": "def-vector-addition",
  "level": "2",
  "url": "sec-vectors-in-rn.html#def-vector-addition",
  "type": "Definition",
  "number": "2.4",
  "title": "Addition in <span class=\"process-math\">\\(\\R^n\\)<\/span>.",
  "body": " Addition in      If and are in , then is obtained by adding together corresponding entries of the vectors.    The zero vector in is the zero matrix, and is denoted .      "
},
{
  "id": "thm-vector-addition-properties",
  "level": "2",
  "url": "sec-vectors-in-rn.html#thm-vector-addition-properties",
  "type": "Theorem",
  "number": "2.5",
  "title": "Properties of Vector Addition.",
  "body": " Properties of Vector Addition   Let , , and be vectors in . Then the following properties hold.    (vector addition is commutative).  (vector addition is associative).  (existence of an additive identity).  (existence of an additive inverse).     "
},
{
  "id": "def-vector-scalar-multiplication",
  "level": "2",
  "url": "sec-vectors-in-rn.html#def-vector-scalar-multiplication",
  "type": "Definition",
  "number": "2.6",
  "title": "Scalar Multiplication in <span class=\"process-math\">\\(\\R^n\\)<\/span>.",
  "body": " Scalar Multiplication in   If is a vector in and is a scalar, then is obtained by multiplying every entry of by .   "
},
{
  "id": "thm-vector-scalar-properties",
  "level": "2",
  "url": "sec-vectors-in-rn.html#thm-vector-scalar-properties",
  "type": "Theorem",
  "number": "2.7",
  "title": "Properties of Scalar Multiplication.",
  "body": " Properties of Scalar Multiplication   Let be vectors and be scalars. Then the following properties hold.    (scalar multiplication distributes over vector addition).  (scalar multiplication distributes over the addition of scalars).  (scalar multiplication is associative).  (existence of a multiplicative identity).     "
},
{
  "id": "eg-vector-scalar",
  "level": "2",
  "url": "sec-vectors-in-rn.html#eg-vector-scalar",
  "type": "Example",
  "number": "2.8",
  "title": "Adding and Scaling Vectors.",
  "body": " Adding and Scaling Vectors   Let Compute , , and .    Addition and scalar multiplication both work entry by entry:    "
},
{
  "id": "eg-recovering-two-vectors",
  "level": "2",
  "url": "sec-vectors-in-rn.html#eg-recovering-two-vectors",
  "type": "Example",
  "number": "2.9",
  "title": "Recovering Two Vectors from Two Combinations.",
  "body": " Recovering Two Vectors from Two Combinations   Two unknown vectors and in satisfy where the vectors , and the scalar are known.     For every real , decide whether and are determined uniquely, cannot exist, or can be chosen in infinitely many ways. Give formulas in each case.    Apply your answer to , , .    Why would dividing by before separating cases lose part of the answer?        (a) Subtract the first equation from the second. By the properties in and , Everything depends on whether is zero.   Case . Multiplying by gives There is exactly one pair.   Case and . The derived equation reads , which is false. No pair exists: the two equations ask the same sum to equal two different vectors.   Case and . The two equations are the same equation. Every in is allowed, with , so there are infinitely many pairs.   (b) Here , so These are the vectors of .   (c) The factor has no meaning when . Dividing first silently discards both cases with , which are exactly the cases with no solution and with infinitely many. Entry by entry, the problem is the system , , and the three outcomes are those of .   "
},
{
  "id": "subsec-geometry-of-addition-2",
  "level": "2",
  "url": "sec-vectors-in-rn.html#subsec-geometry-of-addition-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "parallelogram defined by and "
},
{
  "id": "fig-parallelogram-law",
  "level": "2",
  "url": "sec-vectors-in-rn.html#fig-parallelogram-law",
  "type": "Figure",
  "number": "2.10",
  "title": "",
  "body": " The parallelogram law. The sum is one diagonal of the parallelogram; the difference is obtained by adding to , and runs from the tip of to the tip of .         \\vec{u}     \\vec{v}         \\vec{u}+\\vec{v}     \\vec{u}-\\vec{v}                 "
},
{
  "id": "sec-vector-form",
  "level": "1",
  "url": "sec-vector-form.html",
  "type": "Section",
  "number": "2.2",
  "title": "Vector and Matrix Forms of a Linear System",
  "body": " Vector and Matrix Forms of a Linear System   A system of linear equations can be written in three equivalent ways: as a list of equations, as a single vector equation, and as a single matrix equation. Each form makes a different feature obvious, and we will move freely between them.    Vector Form   Vector Form of a System   Consider the system of linear equations   Such a system can be expressed in vector form , or as a vector equation , by using linear combinations of column vectors:      Writing a System in Vector Form   Express the following system of linear equations in vector form:            Matrix Form   The Product of a Matrix and a Vector   Let be an matrix with columns , written , and let be an column vector, .  Then the product of matrix and (column) vector is the column vector given by that is, is a linear combination of the columns of .     Writing a System in Matrix Form   Express the system of in matrix form.    The system is with Nothing new has to be computed. The columns of are the three vectors of the vector form in , and by       Changing the Order of the Unknowns   Let be the system of . Do not solve it.     Store the unknowns in the order . Find the matrix for which represents the very same equations, and justify the position of each column.    A student instead interchanges rows 1 and 3 of and leaves unchanged. Are the equations still the same? How must change if the first and third equations are interchanged?        (a) By , . The vector form does not care in which order its terms are added, so we need , , : Each column travels with its unknown. As a check, the first row of reads , the first equation again.   (b) No. A row of the augmented matrix is one equation: its coefficients together with its constant. Moving the rows of alone attaches each constant to the wrong equation. The first equation would become and the third , and neither belongs to the original system. Interchanging two equations is an elementary operation ( ) only when the whole rows move, so the constants must be interchanged as well:   In short, reordering the unknowns permutes the columns of and leaves alone; reordering the equations permutes the rows of and the entries of together.     Three Forms, One System  The three forms say the same thing. In particular, is consistent precisely when can be written as a linear combination of the columns of . This observation is the bridge between solving systems and the geometric language of the next two sections.    "
},
{
  "id": "def-vector-form",
  "level": "2",
  "url": "sec-vector-form.html#def-vector-form",
  "type": "Definition",
  "number": "2.11",
  "title": "Vector Form of a System.",
  "body": " Vector Form of a System   Consider the system of linear equations   Such a system can be expressed in vector form , or as a vector equation , by using linear combinations of column vectors:    "
},
{
  "id": "eg-vector-form",
  "level": "2",
  "url": "sec-vector-form.html#eg-vector-form",
  "type": "Example",
  "number": "2.12",
  "title": "Writing a System in Vector Form.",
  "body": " Writing a System in Vector Form   Express the following system of linear equations in vector form:         "
},
{
  "id": "def-matrix-vector-product",
  "level": "2",
  "url": "sec-vector-form.html#def-matrix-vector-product",
  "type": "Definition",
  "number": "2.13",
  "title": "The Product of a Matrix and a Vector.",
  "body": " The Product of a Matrix and a Vector   Let be an matrix with columns , written , and let be an column vector, .  Then the product of matrix and (column) vector is the column vector given by that is, is a linear combination of the columns of .   "
},
{
  "id": "eg-matrix-form",
  "level": "2",
  "url": "sec-vector-form.html#eg-matrix-form",
  "type": "Example",
  "number": "2.14",
  "title": "Writing a System in Matrix Form.",
  "body": " Writing a System in Matrix Form   Express the system of in matrix form.    The system is with Nothing new has to be computed. The columns of are the three vectors of the vector form in , and by     "
},
{
  "id": "eg-reordering-unknowns",
  "level": "2",
  "url": "sec-vector-form.html#eg-reordering-unknowns",
  "type": "Example",
  "number": "2.15",
  "title": "Changing the Order of the Unknowns.",
  "body": " Changing the Order of the Unknowns   Let be the system of . Do not solve it.     Store the unknowns in the order . Find the matrix for which represents the very same equations, and justify the position of each column.    A student instead interchanges rows 1 and 3 of and leaves unchanged. Are the equations still the same? How must change if the first and third equations are interchanged?        (a) By , . The vector form does not care in which order its terms are added, so we need , , : Each column travels with its unknown. As a check, the first row of reads , the first equation again.   (b) No. A row of the augmented matrix is one equation: its coefficients together with its constant. Moving the rows of alone attaches each constant to the wrong equation. The first equation would become and the third , and neither belongs to the original system. Interchanging two equations is an elementary operation ( ) only when the whole rows move, so the constants must be interchanged as well:   In short, reordering the unknowns permutes the columns of and leaves alone; reordering the equations permutes the rows of and the entries of together.   "
},
{
  "id": "rem-three-forms",
  "level": "2",
  "url": "sec-vector-form.html#rem-three-forms",
  "type": "Remark",
  "number": "2.16",
  "title": "Three Forms, One System.",
  "body": " Three Forms, One System  The three forms say the same thing. In particular, is consistent precisely when can be written as a linear combination of the columns of . This observation is the bridge between solving systems and the geometric language of the next two sections.  "
},
{
  "id": "sec-homogeneous-systems",
  "level": "1",
  "url": "sec-homogeneous-systems.html",
  "type": "Section",
  "number": "2.3",
  "title": "Homogeneous Systems",
  "body": " Homogeneous Systems   A system whose constant terms are all zero is never inconsistent setting every variable to zero always works. The interesting question is whether anything else works, and the answer turns out to control the behaviour of every related system.    Homogeneous Systems and the Trivial Solution   Homogeneous System   A homogeneous system has the form where are scalars and are variables, , .     The Trivial Solution  Notice that is always a solution to a homogeneous system of equations. We call this the trivial solution . We are interested in finding, if possible, nontrivial solutions .    Solving a Homogeneous System   Solve the system        Here and are free variables. The two nonzero rows read so setting and ,       Linear Combinations and Basic Solutions   Linear Combination   If are columns with entries, and if are scalars, then is a linear combination of columns .     Basic Solutions   Suppose a homogeneous system of linear equations has free variables. Solve it with the free variables as parameters , and collect the terms of each parameter. The solutions then take the form The vectors are called the basic solutions of the system. The basic solution is the solution in which the th free variable is and the other free variables are , and every solution of the system is a linear combination of the basic solutions.     Basic Solutions of a Homogeneous System   Continuing , write the general solution as a linear combination.    Renaming the parameters and , the general solution is   The vectors are the basic solutions ( ), and the general solution is a linear combination of the basic ones.     Do Two Parameters Always Give Every Solution?   Let and be the basic solutions of , so that every solution of the system is .     Let and . A student claims that , with , is another description of all solutions, because it still has two parameters. Decide whether the claim is correct. If it is not, exhibit a solution it misses.    Replace by . Prove that now describes every solution, and give the conversions between the old coefficients and the new ones.        (a) The claim is wrong. Since , Only the multiples of the single vector appear. In each of them the third and fourth entries are equal, whereas has third entry and fourth entry . So is a solution the description misses. There are two symbols but only one independent choice, the number .   (b) Now and which is a solution for every and . Conversely, a given solution is obtained when and , that is, when These values exist and are unique, so every solution appears exactly once.  Counting parameters is not enough; what matters is whether the vectors they multiply are really different directions. The section on linear independence, later in this chapter, gives this property a name.     A Homogeneous System with a Parameter   Find all values of for which the system has nontrivial solutions, and determine the solutions.        Case (I): . The third row gives , so ; the second row then gives , so ; and the first row gives . This is the trivial solution, and hence when there is no nontrivial solution.   Case (II): . The matrix becomes so and , with free. Writing ,       The Structure of the Solution Set   Particular Plus Homogeneous   Suppose the matrix equation is consistent and let be a solution. Then the solution set of is the set of all the vectors of the form , as ranges over all solutions of the homogeneous equation .     Comparing a Homogeneous System with Its Non-Homogeneous Partner   Solve the following systems and explain the relation between their solution sets.         The homogeneous system.  So and . With , where is the basic solution.   The non-homogeneous system.  So and . With ,   Note that is a solution of the non-homogeneous system, whereas is the solution of the homogeneous system.  Geometrically, is a vector in , whereas corresponds to a line in . The solution set of the non-homogeneous system is that line translated by .   The picture to remember. The homogeneous solutions form a line through the origin (gray). Adding one particular solution of translates that line: every solution of the non-homogeneous system is (olive green).          s\\vec{v}_1     \\vec{p} + s\\vec{v}_1      \\vec{p}                   draws this picture for the two systems of this example, in . Two operations relate the two solution sets. Scaling the basic solution by gives the homogeneous solution and moves along the gray line through the origin. Adding  then carries the point to on the olive line.   The two solution sets of this example in . The gray line through the origin holds the homogeneous solutions , with ; the olive line, parallel to it and one unit lower, holds the solutions of the non-homogeneous system, with . In the interactive figure the slider sets : the thin dark arrow is , the thick gray arrow is , and the dashed copies of and complete the parallelogram whose far corner is . Play the guide to watch slide along , and drag the picture to rotate it. The starting position, , gives . A button replaces by another particular solution, : the parallelogram leans, and the olive line does not move.       Which Right-Hand Sides Are Compatible?   Keep the left-hand sides of and let the right-hand sides be arbitrary numbers , , :      Determine exactly which triples give a consistent system, and find every solution in that case.    Write the solutions as a particular solution plus a homogeneous solution, as in .    Do two different compatible right-hand sides give the same line or different lines?    Recover both systems of as checks.        (a) Row reduce the augmented matrix: The system is consistent exactly when . In that case and , with free:    (b) Separating the part that contains , The homogeneous part is the same for every compatible right-hand side.   (c) Different lines. Every solution set is a line parallel to . If one point lay on two of these lines, substituting it into the three left-hand sides would produce both and , so the two triples would be equal. Distinct compatible right-hand sides therefore give distinct parallel lines with no point in common.   (d) For the condition holds and : the line through the origin. For it holds again and , as in . A right-hand side such as fails the condition, and then there is no translate at all.  The compatible right-hand sides are exactly the vectors with . Each column of the coefficient matrix satisfies this condition, in agreement with .     Solutions for a New Right-Hand Side   A matrix has three columns. Its entries are not given, but two facts about it are.   The solution set of is the line of all vectors , , where and .    For a second right-hand side , the vector is a solution of .   Answer each part, then select Check Me to see feedback. You can change an answer and check again.     Exactly one solution of has first entry . Its second entry is and its third entry is .        Yes. By the solutions of are the vectors , and the first entry is when .       The vector solves , not . Start from instead of .       That is the second entry of itself, whose first entry is . Which vectors can be added to without changing ?       Not yet. The line is the solution set of , and that set does not depend on the right-hand side. Add a multiple of to .         Yes: , and .       The vector solves , not . Start from instead of .       Not yet. Every solution of is for some . Which makes the first entry ?         Which of these vectors are solutions of ? Select all of them.          is a solution: .          is a solution: subtracting changes nothing, because .          is not a solution: , and because . (If were , then would be a multiple of , and it is not.)          is not a solution: , which equals only if . That cannot be, since is not on the line .          is not a solution: it gives , which equals only if . Then would be a multiple of , and it is not.        "
},
{
  "id": "def-homogeneous",
  "level": "2",
  "url": "sec-homogeneous-systems.html#def-homogeneous",
  "type": "Definition",
  "number": "2.17",
  "title": "Homogeneous System.",
  "body": " Homogeneous System   A homogeneous system has the form where are scalars and are variables, , .   "
},
{
  "id": "rem-trivial-solution",
  "level": "2",
  "url": "sec-homogeneous-systems.html#rem-trivial-solution",
  "type": "Remark",
  "number": "2.18",
  "title": "The Trivial Solution.",
  "body": " The Trivial Solution  Notice that is always a solution to a homogeneous system of equations. We call this the trivial solution . We are interested in finding, if possible, nontrivial solutions .  "
},
{
  "id": "eg-homogeneous-basic",
  "level": "2",
  "url": "sec-homogeneous-systems.html#eg-homogeneous-basic",
  "type": "Example",
  "number": "2.19",
  "title": "Solving a Homogeneous System.",
  "body": " Solving a Homogeneous System   Solve the system        Here and are free variables. The two nonzero rows read so setting and ,    "
},
{
  "id": "def-linear-combination",
  "level": "2",
  "url": "sec-homogeneous-systems.html#def-linear-combination",
  "type": "Definition",
  "number": "2.20",
  "title": "Linear Combination.",
  "body": " Linear Combination   If are columns with entries, and if are scalars, then is a linear combination of columns .   "
},
{
  "id": "def-basic-solutions",
  "level": "2",
  "url": "sec-homogeneous-systems.html#def-basic-solutions",
  "type": "Definition",
  "number": "2.21",
  "title": "Basic Solutions.",
  "body": " Basic Solutions   Suppose a homogeneous system of linear equations has free variables. Solve it with the free variables as parameters , and collect the terms of each parameter. The solutions then take the form The vectors are called the basic solutions of the system. The basic solution is the solution in which the th free variable is and the other free variables are , and every solution of the system is a linear combination of the basic solutions.   "
},
{
  "id": "eg-basic-solutions",
  "level": "2",
  "url": "sec-homogeneous-systems.html#eg-basic-solutions",
  "type": "Example",
  "number": "2.22",
  "title": "Basic Solutions of a Homogeneous System.",
  "body": " Basic Solutions of a Homogeneous System   Continuing , write the general solution as a linear combination.    Renaming the parameters and , the general solution is   The vectors are the basic solutions ( ), and the general solution is a linear combination of the basic ones.   "
},
{
  "id": "eg-two-parameters-enough",
  "level": "2",
  "url": "sec-homogeneous-systems.html#eg-two-parameters-enough",
  "type": "Example",
  "number": "2.23",
  "title": "Do Two Parameters Always Give Every Solution?",
  "body": " Do Two Parameters Always Give Every Solution?   Let and be the basic solutions of , so that every solution of the system is .     Let and . A student claims that , with , is another description of all solutions, because it still has two parameters. Decide whether the claim is correct. If it is not, exhibit a solution it misses.    Replace by . Prove that now describes every solution, and give the conversions between the old coefficients and the new ones.        (a) The claim is wrong. Since , Only the multiples of the single vector appear. In each of them the third and fourth entries are equal, whereas has third entry and fourth entry . So is a solution the description misses. There are two symbols but only one independent choice, the number .   (b) Now and which is a solution for every and . Conversely, a given solution is obtained when and , that is, when These values exist and are unique, so every solution appears exactly once.  Counting parameters is not enough; what matters is whether the vectors they multiply are really different directions. The section on linear independence, later in this chapter, gives this property a name.   "
},
{
  "id": "eg-homogeneous-parameter",
  "level": "2",
  "url": "sec-homogeneous-systems.html#eg-homogeneous-parameter",
  "type": "Example",
  "number": "2.24",
  "title": "A Homogeneous System with a Parameter.",
  "body": " A Homogeneous System with a Parameter   Find all values of for which the system has nontrivial solutions, and determine the solutions.        Case (I): . The third row gives , so ; the second row then gives , so ; and the first row gives . This is the trivial solution, and hence when there is no nontrivial solution.   Case (II): . The matrix becomes so and , with free. Writing ,    "
},
{
  "id": "thm-particular-plus-homogeneous",
  "level": "2",
  "url": "sec-homogeneous-systems.html#thm-particular-plus-homogeneous",
  "type": "Theorem",
  "number": "2.25",
  "title": "Particular Plus Homogeneous.",
  "body": " Particular Plus Homogeneous   Suppose the matrix equation is consistent and let be a solution. Then the solution set of is the set of all the vectors of the form , as ranges over all solutions of the homogeneous equation .   "
},
{
  "id": "eg-structure-comparison",
  "level": "2",
  "url": "sec-homogeneous-systems.html#eg-structure-comparison",
  "type": "Example",
  "number": "2.26",
  "title": "Comparing a Homogeneous System with Its Non-Homogeneous Partner.",
  "body": " Comparing a Homogeneous System with Its Non-Homogeneous Partner   Solve the following systems and explain the relation between their solution sets.         The homogeneous system.  So and . With , where is the basic solution.   The non-homogeneous system.  So and . With ,   Note that is a solution of the non-homogeneous system, whereas is the solution of the homogeneous system.  Geometrically, is a vector in , whereas corresponds to a line in . The solution set of the non-homogeneous system is that line translated by .   The picture to remember. The homogeneous solutions form a line through the origin (gray). Adding one particular solution of translates that line: every solution of the non-homogeneous system is (olive green).          s\\vec{v}_1     \\vec{p} + s\\vec{v}_1      \\vec{p}                   draws this picture for the two systems of this example, in . Two operations relate the two solution sets. Scaling the basic solution by gives the homogeneous solution and moves along the gray line through the origin. Adding  then carries the point to on the olive line.   The two solution sets of this example in . The gray line through the origin holds the homogeneous solutions , with ; the olive line, parallel to it and one unit lower, holds the solutions of the non-homogeneous system, with . In the interactive figure the slider sets : the thin dark arrow is , the thick gray arrow is , and the dashed copies of and complete the parallelogram whose far corner is . Play the guide to watch slide along , and drag the picture to rotate it. The starting position, , gives . A button replaces by another particular solution, : the parallelogram leans, and the olive line does not move.     "
},
{
  "id": "eg-compatible-right-hand-sides",
  "level": "2",
  "url": "sec-homogeneous-systems.html#eg-compatible-right-hand-sides",
  "type": "Example",
  "number": "2.29",
  "title": "Which Right-Hand Sides Are Compatible?",
  "body": " Which Right-Hand Sides Are Compatible?   Keep the left-hand sides of and let the right-hand sides be arbitrary numbers , , :      Determine exactly which triples give a consistent system, and find every solution in that case.    Write the solutions as a particular solution plus a homogeneous solution, as in .    Do two different compatible right-hand sides give the same line or different lines?    Recover both systems of as checks.        (a) Row reduce the augmented matrix: The system is consistent exactly when . In that case and , with free:    (b) Separating the part that contains , The homogeneous part is the same for every compatible right-hand side.   (c) Different lines. Every solution set is a line parallel to . If one point lay on two of these lines, substituting it into the three left-hand sides would produce both and , so the two triples would be equal. Distinct compatible right-hand sides therefore give distinct parallel lines with no point in common.   (d) For the condition holds and : the line through the origin. For it holds again and , as in . A right-hand side such as fails the condition, and then there is no translate at all.  The compatible right-hand sides are exactly the vectors with . Each column of the coefficient matrix satisfies this condition, in agreement with .   "
},
{
  "id": "ck-new-right-hand-side",
  "level": "2",
  "url": "sec-homogeneous-systems.html#ck-new-right-hand-side",
  "type": "Checkpoint",
  "number": "2.30",
  "title": "Solutions for a New Right-Hand Side.",
  "body": " Solutions for a New Right-Hand Side   A matrix has three columns. Its entries are not given, but two facts about it are.   The solution set of is the line of all vectors , , where and .    For a second right-hand side , the vector is a solution of .   Answer each part, then select Check Me to see feedback. You can change an answer and check again.     Exactly one solution of has first entry . Its second entry is and its third entry is .        Yes. By the solutions of are the vectors , and the first entry is when .       The vector solves , not . Start from instead of .       That is the second entry of itself, whose first entry is . Which vectors can be added to without changing ?       Not yet. The line is the solution set of , and that set does not depend on the right-hand side. Add a multiple of to .         Yes: , and .       The vector solves , not . Start from instead of .       Not yet. Every solution of is for some . Which makes the first entry ?         Which of these vectors are solutions of ? Select all of them.          is a solution: .          is a solution: subtracting changes nothing, because .          is not a solution: , and because . (If were , then would be a multiple of , and it is not.)          is not a solution: , which equals only if . That cannot be, since is not on the line .          is not a solution: it gives , which equals only if . Then would be a multiple of , and it is not.      "
},
{
  "id": "sec-span",
  "level": "1",
  "url": "sec-span.html",
  "type": "Section",
  "number": "2.4",
  "title": "Span of a Set of Vectors",
  "body": " Span of a Set of Vectors   Several figures in this section and the next are interactive. Each shows a matrix transformation whose columns are the vectors under discussion, so the olive green region in the right pane is exactly their span. Click and drag the head of the input vector or the output vector ; drag inside a three-dimensional pane to rotate it. The deep wine object in the left pane is the solution set of , which is a single point exactly when the vectors are linearly independent.    Span   Let be a set of vectors in . Then the collection of all linear combinations ( ) of these vectors is called the span of these vectors, written .     Describing a Span   Describe the span of the vectors and .    Note that any linear combination of and is of the form which can be thought of as a vector in the -plane.  Also, consider an arbitrary vector in the -plane. We can write any such vector as a linear combination of and . Solving amounts to row reducing giving and . That is,   Hence is the -plane.   The same span, as the range of with and as the columns of . Every output has first entry , so the olive green range in the right pane is the -plane. Click and drag the head of in the left pane: the output sweeps out that plane and never leaves it. Drag off the plane instead and the equation is marked inconsistent.       What Happens When We Add a Third Vector?   Consider , where the span of and was the -plane. Suppose we add another vector , and consider the span of , , and . What would happen to the span?     Case (I): is also a vector in the -plane. For example, consider . Then is already in : Hence  adding gained us nothing.   Case (II): is not in the -plane. For example, . Notice that any vector in can be written as a linear combination of , , and : where Hence .  The moral: a new vector enlarges the span exactly when it is not already in the span. This is the idea that the next section makes precise.   Case (II), with , , and as the columns of . Because points off the -plane, the olive green range now fills the whole output pane: . Click and drag the head of anywhere it is always reachable, and the deep wine solution set stays a single point. Compare : had we instead added the of Case (I), which already lies in the plane, the range would have stayed that same plane and the solution set would have grown to a line.       Same Span, More Ways to Write a Vector   Let and as in , and let .     Write as a linear combination of and . In how many ways can this be done?    Case (I): . Find every triple with . The span did not change in this case; what did?    Case (II): . Find every such triple. Why was a target with nonzero first entry out of reach of and alone?        (a) Comparing entries in gives and , so and . There is exactly one way:    (b) The entries give and . With free, The freedom comes from the relation , which is from rewritten. Adding times this relation to changes the coefficients but not the vector. The span is the same plane as before; what is lost is the uniqueness of the coefficients.   (c) The first entry of is , and the first entry of is , so . Part (a) then forces , : the only triple is . Every combination of and has first entry , so a target with nonzero first entry is not in ; the new vector is what supplies that entry.  A redundant vector leaves the span alone and costs the uniqueness of the coefficients. A vector outside the span enlarges it and keeps the coefficients unique. This is the distinction that the next section, on linear independence, makes precise.     Seeing a Span  The examples above were settled by row reduction. The same facts can be seen directly: the span of two vectors in that are not multiples of one another is a plane through the origin, and a vector lies in that span exactly when it lies on that plane.   The columns of are and , so the olive green region in the right pane is   a plane through the origin. Click and drag the head of in the left pane: the output sweeps that plane and never leaves it. The starting values reach .     The same two vectors. Now click and drag the head of in the right pane off the olive green plane: the equation is marked inconsistent, because such a is not a linear combination of and . So is a plane, not all of .     An Equation for the Plane  The plane in these two figures has a compact description. A vector is perpendicular to both and exactly when it is perpendicular to the whole plane, and is such a vector. So Substituting confirms the two figures: gives , while gives .     A Harder Example   When Does a Third Vector Fail to Enlarge the Span?   Let where is a real number.     For which values of is ?    For the exceptional value of , describe the span by an equation and write explicitly in terms of and .        (1) The three vectors span exactly when is consistent for every , where . We row reduce the augmented matrix of this system for a general : If , this row-echelon matrix has no row of the form with , so the system is consistent for every ( ). If , the last row is , and the system is inconsistent whenever , for example for . Therefore    (2) Take , so . Solving gives and , hence and ; the third coordinate checks out, since . So which means adds nothing: , a plane.  A vector perpendicular to both and is , since and . Hence, when , and indeed satisfies .     The exceptional case of , with as the columns. Even with three vectors the olive green range is only the plane . Click and drag the head of : the output never escapes that plane, because contributes no new direction.     "
},
{
  "id": "def-span",
  "level": "2",
  "url": "sec-span.html#def-span",
  "type": "Definition",
  "number": "2.31",
  "title": "Span.",
  "body": " Span   Let be a set of vectors in . Then the collection of all linear combinations ( ) of these vectors is called the span of these vectors, written .   "
},
{
  "id": "eg-span-plane",
  "level": "2",
  "url": "sec-span.html#eg-span-plane",
  "type": "Example",
  "number": "2.32",
  "title": "Describing a Span.",
  "body": " Describing a Span   Describe the span of the vectors and .    Note that any linear combination of and is of the form which can be thought of as a vector in the -plane.  Also, consider an arbitrary vector in the -plane. We can write any such vector as a linear combination of and . Solving amounts to row reducing giving and . That is,   Hence is the -plane.   The same span, as the range of with and as the columns of . Every output has first entry , so the olive green range in the right pane is the -plane. Click and drag the head of in the left pane: the output sweeps out that plane and never leaves it. Drag off the plane instead and the equation is marked inconsistent.     "
},
{
  "id": "eg-span-adding-vector",
  "level": "2",
  "url": "sec-span.html#eg-span-adding-vector",
  "type": "Example",
  "number": "2.34",
  "title": "What Happens When We Add a Third Vector?",
  "body": " What Happens When We Add a Third Vector?   Consider , where the span of and was the -plane. Suppose we add another vector , and consider the span of , , and . What would happen to the span?     Case (I): is also a vector in the -plane. For example, consider . Then is already in : Hence  adding gained us nothing.   Case (II): is not in the -plane. For example, . Notice that any vector in can be written as a linear combination of , , and : where Hence .  The moral: a new vector enlarges the span exactly when it is not already in the span. This is the idea that the next section makes precise.   Case (II), with , , and as the columns of . Because points off the -plane, the olive green range now fills the whole output pane: . Click and drag the head of anywhere it is always reachable, and the deep wine solution set stays a single point. Compare : had we instead added the of Case (I), which already lies in the plane, the range would have stayed that same plane and the solution set would have grown to a line.     "
},
{
  "id": "eg-same-span-more-ways",
  "level": "2",
  "url": "sec-span.html#eg-same-span-more-ways",
  "type": "Example",
  "number": "2.36",
  "title": "Same Span, More Ways to Write a Vector.",
  "body": " Same Span, More Ways to Write a Vector   Let and as in , and let .     Write as a linear combination of and . In how many ways can this be done?    Case (I): . Find every triple with . The span did not change in this case; what did?    Case (II): . Find every such triple. Why was a target with nonzero first entry out of reach of and alone?        (a) Comparing entries in gives and , so and . There is exactly one way:    (b) The entries give and . With free, The freedom comes from the relation , which is from rewritten. Adding times this relation to changes the coefficients but not the vector. The span is the same plane as before; what is lost is the uniqueness of the coefficients.   (c) The first entry of is , and the first entry of is , so . Part (a) then forces , : the only triple is . Every combination of and has first entry , so a target with nonzero first entry is not in ; the new vector is what supplies that entry.  A redundant vector leaves the span alone and costs the uniqueness of the coefficients. A vector outside the span enlarges it and keeps the coefficients unique. This is the distinction that the next section, on linear independence, makes precise.   "
},
{
  "id": "fig-span-plane-hit",
  "level": "2",
  "url": "sec-span.html#fig-span-plane-hit",
  "type": "Figure",
  "number": "2.37",
  "title": "",
  "body": " The columns of are and , so the olive green region in the right pane is   a plane through the origin. Click and drag the head of in the left pane: the output sweeps that plane and never leaves it. The starting values reach .   "
},
{
  "id": "fig-span-plane-miss",
  "level": "2",
  "url": "sec-span.html#fig-span-plane-miss",
  "type": "Figure",
  "number": "2.38",
  "title": "",
  "body": " The same two vectors. Now click and drag the head of in the right pane off the olive green plane: the equation is marked inconsistent, because such a is not a linear combination of and . So is a plane, not all of .   "
},
{
  "id": "rem-span-normal",
  "level": "2",
  "url": "sec-span.html#rem-span-normal",
  "type": "Remark",
  "number": "2.39",
  "title": "An Equation for the Plane.",
  "body": " An Equation for the Plane  The plane in these two figures has a compact description. A vector is perpendicular to both and exactly when it is perpendicular to the whole plane, and is such a vector. So Substituting confirms the two figures: gives , while gives .  "
},
{
  "id": "eg-span-parameter",
  "level": "2",
  "url": "sec-span.html#eg-span-parameter",
  "type": "Example",
  "number": "2.40",
  "title": "When Does a Third Vector Fail to Enlarge the Span?",
  "body": " When Does a Third Vector Fail to Enlarge the Span?   Let where is a real number.     For which values of is ?    For the exceptional value of , describe the span by an equation and write explicitly in terms of and .        (1) The three vectors span exactly when is consistent for every , where . We row reduce the augmented matrix of this system for a general : If , this row-echelon matrix has no row of the form with , so the system is consistent for every ( ). If , the last row is , and the system is inconsistent whenever , for example for . Therefore    (2) Take , so . Solving gives and , hence and ; the third coordinate checks out, since . So which means adds nothing: , a plane.  A vector perpendicular to both and is , since and . Hence, when , and indeed satisfies .   "
},
{
  "id": "fig-span-three-coplanar",
  "level": "2",
  "url": "sec-span.html#fig-span-three-coplanar",
  "type": "Figure",
  "number": "2.41",
  "title": "",
  "body": " The exceptional case of , with as the columns. Even with three vectors the olive green range is only the plane . Click and drag the head of : the output never escapes that plane, because contributes no new direction.   "
},
{
  "id": "sec-linear-independence",
  "level": "1",
  "url": "sec-linear-independence.html",
  "type": "Section",
  "number": "2.5",
  "title": "Linear Independence",
  "body": " Linear Independence   Definition and First Examples   Linearly Independent Set of Vectors   Let be a set of vectors in . This set is linearly independent if no vector in the set is in the span ( ) of the other vectors of that set. A set that is not linearly independent is called linearly dependent .     Testing Independence from the Definition   Consider the vectors Is the set linearly independent?     (I) We can easily see that is not in , since that span is the -plane by , while the first entry of is .   (II) Solving leads to which has no solution. Hence is not in .   (III) Similarly, one can show that has no solution, which means is not in .  From (I), (II), and (III), we can conclude that is a linearly independent set.      Linear Independence as a Linear Combination  Checking every vector against the span of all the others, as we just did, is laborious. The following theorem provides a familiar way to check if a set of vectors is linearly independent.   Independence and the Trivial Solution   The collection of vectors in is linearly independent if and only if whenever it follows that each .  Thus in is linearly independent exactly when the system of linear equations has only the trivial solution ( ), where is the matrix having these vectors as columns.    If some , we may solve for in terms of the other vectors, exhibiting as a member of the span of the others. Conversely, if some lies in the span of the others, say , then is a nontrivial relation, since the coefficient of is .     Is One Check Enough?   In the first check showed that is not in , because its first entry is nonzero. A student stops there and declares linearly independent.     Is this reasoning complete? Give three vectors for which is not in and yet the set is linearly dependent.    Prove the corrected criterion: is linearly independent exactly when is linearly independent and is not in .    Use (b) to redo with a single two-variable check.        (a) No. Take Here is the -axis and is not on it. But , so is in and the set is linearly dependent.   (b) Suppose first that is linearly independent and is not in , and let . If , then would be in , which is excluded. So and , and the independence of gives . By the three vectors are linearly independent.  Conversely, suppose is linearly independent. Then is not in by . And if , then , so by ; that is, is linearly independent.   (c) For and , the equation gives and , hence . The vector has first entry , so it lies outside the -plane . By (b) the set is linearly independent: one system in two unknowns in place of three span tests.     Expressing a Vector as a Linear Combination   Let Express as a linear combination of the columns of , or show that this is impossible.    Consider . As stated in , if has only the trivial solution, then is a linearly independent set. If this is the case, we will not be able to write as a linear combination of the columns of .  Also, if has a nontrivial solution, then we have and if , then   Row reducing,   With and free, back-substitution gives   For and we get , , , , , so Since , we may solve for . As an example, can be written as the following linear combination of the columns of :      Too Many Vectors   Any set in is linearly dependent if .     More Vectors Than Entries  In above, the set in was shown to be a linearly dependent set. Note that the number of vectors in the set is more than the number of entries in each vector.  The reason is that the associated homogeneous system has equations in unknowns; with there are at most pivots and hence at least one free variable, so a nontrivial solution exists ( ).     Seeing Dependence  Geometrically, dependence is a collapse. Two vectors in normally span a plane; if one is a multiple of the other, the span drops to a line. Three vectors normally span all of ; if they happen to lie on a common plane through the origin, the span drops to that plane. In each case the set is dependent exactly when the span is smaller than it ought to be.    and as the columns of . They are linearly independent, and the deep wine solution set in the left pane is a single point : the only way to write as a combination of them is the trivial one. Click and drag the head of along the olive green plane and the solution point follows, always alone.     Now and . The set is linearly dependent, and two things collapse at once: the olive green range drops from a plane to a line , and the deep wine solution set grows from a point to a line . Click and drag the head of along that deep wine line the output never moves, which is precisely a nontrivial dependence relation.     Three vectors , , with . The olive green range is a plane rather than , and the deep wine solution set is a line: dragging the head of along it leaves fixed, exhibiting the relation .     A Redundant Vector Adds Nothing  This is made visible. In  lies in ; in , lies in . Each redundant vector is one the span was already reaching, which is why adding it buys no new dimension.     New Sets from Old   Independence of the Pairwise Sums   Let , , be vectors in . Show that     Both directions rest on one computation. For scalars , regrouping gives    ( ) Suppose is linearly independent, and suppose the left-hand side above is . Then all three coefficients on the right must vanish: The first two give and ; substituting into the third gives , so and then . Only the trivial combination gives , so the pairwise sums are linearly independent by .   ( ) We prove the contrapositive. Suppose is linearly dependent , so there are scalars , not all zero, with . We want , not all zero, with , , . Adding the first two of these equations and subtracting the third gives , and and are found in the same way: These three numbers do satisfy the three equations. They are not all zero: otherwise , , and would all be zero.  For this choice of the displayed identity gives a nontrivial dependence among the pairwise sums. So dependence of forces dependence of the sums, which is the contrapositive of the direction we wanted.   A warning. Solving for , , is doing real work. The same argument with four vectors and the cyclic sums fails: those four sums always satisfy so they are dependent no matter how independent the are.     What One Relation Tells You   Four vectors in satisfy Nothing else is known about them. Answer each part, then select Check Me to see feedback. You can change an answer and check again.     Let be the matrix whose columns are , in that order. The weights in the relation, read in the same order, form a nontrivial solution of . Its four entries are , , , and .        Yes: the weight on is .       The first entry is the weight on in the relation.         Yes: the relation contains , so the weight on is .       Watch the sign: the relation contains , so the weight on is .       The second entry is the weight on in the relation, sign included.         Yes: does not appear, so its weight is . The solution is still nontrivial, because other entries are not .       The is the weight on . The vector does not appear in the relation; what weight does that correspond to?       The vector does not appear in the relation. What weight does that correspond to?         Yes: the weight on is . By , one nontrivial solution of is enough to make the four vectors linearly dependent.       The fourth entry is the weight on , the last vector in the relation.         Which of these statements must be true, whatever the four vectors are? Select all of them.      The set is linearly dependent.     must be linearly dependent: the relation combines just these three vectors, with weights that are not all zero.      The vector is in .     must be in : solving the relation gives . Any vector whose weight in the relation is not can be solved for in this way.      The vector is in .     need not be in . Its weight in the relation is , so the relation says nothing about it. For example, , , , satisfy the relation, and every combination of the other three has third entry .       .    The two spans must be equal: is already a combination of and , so leaving it out of the list does not shrink the span.      The set is linearly dependent.     need not be linearly dependent. With , , and , the relation holds, yet is not a multiple of . A linearly dependent set can contain linearly independent subsets.        "
},
{
  "id": "def-linear-independence",
  "level": "2",
  "url": "sec-linear-independence.html#def-linear-independence",
  "type": "Definition",
  "number": "2.42",
  "title": "Linearly Independent Set of Vectors.",
  "body": " Linearly Independent Set of Vectors   Let be a set of vectors in . This set is linearly independent if no vector in the set is in the span ( ) of the other vectors of that set. A set that is not linearly independent is called linearly dependent .   "
},
{
  "id": "eg-independence-by-definition",
  "level": "2",
  "url": "sec-linear-independence.html#eg-independence-by-definition",
  "type": "Example",
  "number": "2.43",
  "title": "Testing Independence from the Definition.",
  "body": " Testing Independence from the Definition   Consider the vectors Is the set linearly independent?     (I) We can easily see that is not in , since that span is the -plane by , while the first entry of is .   (II) Solving leads to which has no solution. Hence is not in .   (III) Similarly, one can show that has no solution, which means is not in .  From (I), (II), and (III), we can conclude that is a linearly independent set.   "
},
{
  "id": "thm-independence-trivial-solution",
  "level": "2",
  "url": "sec-linear-independence.html#thm-independence-trivial-solution",
  "type": "Theorem",
  "number": "2.44",
  "title": "Independence and the Trivial Solution.",
  "body": " Independence and the Trivial Solution   The collection of vectors in is linearly independent if and only if whenever it follows that each .  Thus in is linearly independent exactly when the system of linear equations has only the trivial solution ( ), where is the matrix having these vectors as columns.    If some , we may solve for in terms of the other vectors, exhibiting as a member of the span of the others. Conversely, if some lies in the span of the others, say , then is a nontrivial relation, since the coefficient of is .   "
},
{
  "id": "eg-one-check-enough",
  "level": "2",
  "url": "sec-linear-independence.html#eg-one-check-enough",
  "type": "Example",
  "number": "2.45",
  "title": "Is One Check Enough?",
  "body": " Is One Check Enough?   In the first check showed that is not in , because its first entry is nonzero. A student stops there and declares linearly independent.     Is this reasoning complete? Give three vectors for which is not in and yet the set is linearly dependent.    Prove the corrected criterion: is linearly independent exactly when is linearly independent and is not in .    Use (b) to redo with a single two-variable check.        (a) No. Take Here is the -axis and is not on it. But , so is in and the set is linearly dependent.   (b) Suppose first that is linearly independent and is not in , and let . If , then would be in , which is excluded. So and , and the independence of gives . By the three vectors are linearly independent.  Conversely, suppose is linearly independent. Then is not in by . And if , then , so by ; that is, is linearly independent.   (c) For and , the equation gives and , hence . The vector has first entry , so it lies outside the -plane . By (b) the set is linearly independent: one system in two unknowns in place of three span tests.   "
},
{
  "id": "eg-express-as-combination",
  "level": "2",
  "url": "sec-linear-independence.html#eg-express-as-combination",
  "type": "Example",
  "number": "2.46",
  "title": "Expressing a Vector as a Linear Combination.",
  "body": " Expressing a Vector as a Linear Combination   Let Express as a linear combination of the columns of , or show that this is impossible.    Consider . As stated in , if has only the trivial solution, then is a linearly independent set. If this is the case, we will not be able to write as a linear combination of the columns of .  Also, if has a nontrivial solution, then we have and if , then   Row reducing,   With and free, back-substitution gives   For and we get , , , , , so Since , we may solve for . As an example, can be written as the following linear combination of the columns of :    "
},
{
  "id": "thm-too-many-vectors",
  "level": "2",
  "url": "sec-linear-independence.html#thm-too-many-vectors",
  "type": "Theorem",
  "number": "2.47",
  "title": "Too Many Vectors.",
  "body": " Too Many Vectors   Any set in is linearly dependent if .   "
},
{
  "id": "rem-too-many-vectors",
  "level": "2",
  "url": "sec-linear-independence.html#rem-too-many-vectors",
  "type": "Remark",
  "number": "2.48",
  "title": "More Vectors Than Entries.",
  "body": " More Vectors Than Entries  In above, the set in was shown to be a linearly dependent set. Note that the number of vectors in the set is more than the number of entries in each vector.  The reason is that the associated homogeneous system has equations in unknowns; with there are at most pivots and hence at least one free variable, so a nontrivial solution exists ( ).  "
},
{
  "id": "fig-indep-two-plane",
  "level": "2",
  "url": "sec-linear-independence.html#fig-indep-two-plane",
  "type": "Figure",
  "number": "2.49",
  "title": "",
  "body": "  and as the columns of . They are linearly independent, and the deep wine solution set in the left pane is a single point : the only way to write as a combination of them is the trivial one. Click and drag the head of along the olive green plane and the solution point follows, always alone.   "
},
{
  "id": "fig-dep-two-line",
  "level": "2",
  "url": "sec-linear-independence.html#fig-dep-two-line",
  "type": "Figure",
  "number": "2.50",
  "title": "",
  "body": " Now and . The set is linearly dependent, and two things collapse at once: the olive green range drops from a plane to a line , and the deep wine solution set grows from a point to a line . Click and drag the head of along that deep wine line the output never moves, which is precisely a nontrivial dependence relation.   "
},
{
  "id": "fig-dep-three-plane",
  "level": "2",
  "url": "sec-linear-independence.html#fig-dep-three-plane",
  "type": "Figure",
  "number": "2.51",
  "title": "",
  "body": " Three vectors , , with . The olive green range is a plane rather than , and the deep wine solution set is a line: dragging the head of along it leaves fixed, exhibiting the relation .   "
},
{
  "id": "rem-collapse",
  "level": "2",
  "url": "sec-linear-independence.html#rem-collapse",
  "type": "Remark",
  "number": "2.52",
  "title": "A Redundant Vector Adds Nothing.",
  "body": " A Redundant Vector Adds Nothing  This is made visible. In  lies in ; in , lies in . Each redundant vector is one the span was already reaching, which is why adding it buys no new dimension.  "
},
{
  "id": "eg-independence-sums",
  "level": "2",
  "url": "sec-linear-independence.html#eg-independence-sums",
  "type": "Example",
  "number": "2.53",
  "title": "Independence of the Pairwise Sums.",
  "body": " Independence of the Pairwise Sums   Let , , be vectors in . Show that     Both directions rest on one computation. For scalars , regrouping gives    ( ) Suppose is linearly independent, and suppose the left-hand side above is . Then all three coefficients on the right must vanish: The first two give and ; substituting into the third gives , so and then . Only the trivial combination gives , so the pairwise sums are linearly independent by .   ( ) We prove the contrapositive. Suppose is linearly dependent , so there are scalars , not all zero, with . We want , not all zero, with , , . Adding the first two of these equations and subtracting the third gives , and and are found in the same way: These three numbers do satisfy the three equations. They are not all zero: otherwise , , and would all be zero.  For this choice of the displayed identity gives a nontrivial dependence among the pairwise sums. So dependence of forces dependence of the sums, which is the contrapositive of the direction we wanted.   A warning. Solving for , , is doing real work. The same argument with four vectors and the cyclic sums fails: those four sums always satisfy so they are dependent no matter how independent the are.   "
},
{
  "id": "ck-one-relation",
  "level": "2",
  "url": "sec-linear-independence.html#ck-one-relation",
  "type": "Checkpoint",
  "number": "2.54",
  "title": "What One Relation Tells You.",
  "body": " What One Relation Tells You   Four vectors in satisfy Nothing else is known about them. Answer each part, then select Check Me to see feedback. You can change an answer and check again.     Let be the matrix whose columns are , in that order. The weights in the relation, read in the same order, form a nontrivial solution of . Its four entries are , , , and .        Yes: the weight on is .       The first entry is the weight on in the relation.         Yes: the relation contains , so the weight on is .       Watch the sign: the relation contains , so the weight on is .       The second entry is the weight on in the relation, sign included.         Yes: does not appear, so its weight is . The solution is still nontrivial, because other entries are not .       The is the weight on . The vector does not appear in the relation; what weight does that correspond to?       The vector does not appear in the relation. What weight does that correspond to?         Yes: the weight on is . By , one nontrivial solution of is enough to make the four vectors linearly dependent.       The fourth entry is the weight on , the last vector in the relation.         Which of these statements must be true, whatever the four vectors are? Select all of them.      The set is linearly dependent.     must be linearly dependent: the relation combines just these three vectors, with weights that are not all zero.      The vector is in .     must be in : solving the relation gives . Any vector whose weight in the relation is not can be solved for in this way.      The vector is in .     need not be in . Its weight in the relation is , so the relation says nothing about it. For example, , , , satisfy the relation, and every combination of the other three has third entry .       .    The two spans must be equal: is already a combination of and , so leaving it out of the list does not shrink the span.      The set is linearly dependent.     need not be linearly dependent. With , , and , the relation holds, yet is not a multiple of . A linearly dependent set can contain linearly independent subsets.      "
},
{
  "id": "sec-transformations",
  "level": "1",
  "url": "sec-transformations.html",
  "type": "Section",
  "number": "3.1",
  "title": "Transformations and Linear Transformations",
  "body": " Transformations and Linear Transformations   Transformations   Transformation   A transformation is a function , sometimes written , and is called a transformation from to . The sets and are known as the domain and codomain of . If , then we say is a transformation of .     What do we mean by a function?  Informally, a function is a rule that assigns exactly one vector of to each vector of . We use the notation to mean the transformation applied to the vector .   Before an example whose output has four coordinates, picture the transformation given by We will compute with this same matrix in . Predict: if only the -coordinate of the input changes, should the output move? What does the third column suggest?   Explore the geometry. The domain is three-dimensional and the codomain is two-dimensional. The standard basis arrows, their images, and the columns of share labels and colors. A transparent unit cube maps to a parallelogram; its -edges collapse to points. The captioned guide follows the basis images, a sample vector, and several inputs with one common image.   The basis images are , , and . Consequently, In particular, . Every vector of the form has this same image: the transformation discards the -coordinate. The first two columns are independent ( ), so inputs have the same output precisely when their - and -coordinates agree.   Which different inputs produce the same output? What information does this transformation lose?    Matrix Transformation   If acts by matrix multiplication of a matrix ( ), we call a matrix transformation , and write . The vector is called the image of , and the set of all images is called the range of .     A Matrix Transformation from to   Consider defined by Find the vector that transforms to, and show that is a matrix transformation.     transforms to . Separating the three variables shows that is a matrix transformation:      Which Outputs Occur, and from Which Input?   Let be the transformation of , and let be a proposed output.     Determine exactly when has a solution, and find every input when it does.    Show that your condition is sufficient as well as necessary.    The output has four entries. Do they record four independent pieces of information about the input?        (a) The equation is the linear system . Row reduce its augmented matrix: The last row reads , so the system is consistent exactly when . In that case every column of has a pivot, there is no free variable, and there is exactly one input:    (b) The condition is necessary because of the last row. It is sufficient because, when , the input found in (a) really does produce :    (c) No. The fourth entry of every output is the negative of the third, since , so it repeats what the third entry already says. The range of is the set of vectors of with , not all of . For example, is an output, and the formula in (a) returns its input , whereas is not an output of any input.  Two separate facts appeared here: every output that occurs comes from only one input, and not every vector of the codomain occurs. The next section gives each of them a name.     Equality of Transformations   Suppose and are transformations. Then if and only if for every .     Transformation by Matrix Multiplication   Consider the matrix . By matrix multiplication, transforms vectors in into vectors in . Describe the effect on a general vector, and compute the image of .    Transforming a general vector by looks like this: For example,      A transformation sends a vector in 3-space to its image in the plane.       Recovering the Input from the Output   Let be the transformation of , and suppose that only the output is observed.     Find every input whose output is . Which coordinate of the input cannot be recovered, and which are determined?    A second instrument records . Do the three numbers , , determine the input? Give formulas for it and verify them.    Explain why recording instead would not repair the loss of information.        (a) Row reduce the augmented matrix of : The third column has no pivot, so is free: The output determines and , and it says nothing about .   (b) Yes. The three readings give three equations: Now every column has a pivot, so the input is unique: To verify the new formula, note that , so . For instance, the input gives , , , and the formulas return , , .   (c) With the third row of the augmented matrix is , and the same row operations end with The third column still has no pivot, so remains free. This reading can be computed from the other two, because ; it repeats what is already known. A new reading helps only if it involves .      Linear Transformations   Linear Transformation   A transformation is a linear transformation if it satisfies the following two properties for all and all scalars .      (preservation of addition).     (preservation of scalar multiplication).       A first example comes from geometry. Let be the transformation that rotates every vector counterclockwise about the origin through the angle . The animation in checks the two properties of for , using only what a rotation does to a picture. Rotations return in the last section of this chapter, where the matrix of is found.   A rotation is a linear transformation. Rotating the plane carries the parallelogram on and to the parallelogram on and , so the rotated diagonal is the diagonal of the new parallelogram. A rotation also carries a line through the origin to a line through the origin and does not change lengths, so for every scalar .     Properties of Linear Transformations   Let be a linear transformation, and let .      , implying , so preserves the zero vector.     , implying , so preserves the negative of a vector.    Suppose are vectors in and for some . Then i.e., preserves linear combinations.       Each part uses only the two properties in .     Preservation of scalar multiplication with the scalar gives . On the left, is the zero vector of . On the right, times any vector of is the zero vector of . Hence .    Preservation of scalar multiplication with the scalar gives . Since and , this says .    For two vectors, use preservation of addition and then preservation of scalar multiplication: For vectors, split off the last term in the same way, and repeat the step on the shorter sum that remains. After steps every term has been split off, which gives         Determining a Transformation from Two Values   Let be a linear transformation such that Find .    First, we need to see if can be written as a linear combination of and . Solving : so and ; that is,   Then we use property (3) of :       Matrix Transformations Are Linear   Every Matrix Transformation Is a Linear Transformation   Every matrix transformation is a linear transformation.    Consider the matrix transformation . We will show that such a transformation is in fact linear, i.e., it preserves addition and scalar multiplication.   (1) Preservation of addition. Let be with columns , and let . Then, by ,    (2) Preservation of scalar multiplication. Let and . Then      Every Linear Transformation Is a Matrix Transformation   Let be a linear transformation. Then is a matrix transformation. Furthermore, is induced by the unique matrix where is the th column of the identity matrix , which has s on its diagonal and s everywhere else, and is the th column of .    Let have the entries . Then . Since preserves linear combinations ( ), by . So is a matrix transformation.  To see that is unique, suppose that for all . Then , which is the th column of . So and have the same columns, and .     Finding the Matrix of a Linear Transformation   Let be the linear transformation defined by Find the matrix of .    The columns of are and , and By ,   Note that in fact      Linear or Not?   Let and be the transformations defined by Determine whether these transformations are linear or not and, if possible, find the matrix corresponding to the transformation.     is NOT linear, since it does not preserve the negative of a vector ( ): so whenever .   is a linear transformation, since Hence is a matrix transformation, and every matrix transformation is a linear transformation ( ). By , the columns of its matrix are the images of and :   One can also show that is a linear transformation by showing that it preserves vector addition and scalar multiplication. Let and , and let . Then Note that the downside of this method is that it does not provide the matrix .     Transformations That Are Not Matrix Transformations   Can you come up with an example of a transformation that is NOT a matrix transformation? Explain why it is not a matrix transformation.    As an example, consider defined by . You can easily check that does not preserve , since , and hence it is not a linear transformation ( ), so by it is not a matrix transformation.  Also, we cannot find a matrix such that for all we have . Again consider . Then , which is impossible.  As another example, consider defined by . If such an existed, then would require for all , which is not possible.     Passing a Few Checks Is Not Enough   For real numbers and , define by      Determine exactly which and make a linear transformation.    Take and . Show that , and , and that is still not linear.    A matrix is determined by its columns, and the columns are the images of and . Why does this not show that the of part (b) is the transformation ?        (a) A linear transformation preserves the zero vector ( ), and , so is necessary. With , Preservation of scalar multiplication requires , so is necessary too. Conversely, when we have , the matrix transformation of , which is linear by . Hence is linear exactly when .   (b) The term vanishes when and when , so Yet is not linear, by part (a): .   (c) The statement about columns is a statement about linear transformations ( ). If is known to be linear, then by , so the two basis images determine . For a function that is not known to be linear, that step is not available. The matrix with columns and is , and its transformation sends to itself, while sends it to .  One failed instance, as in , is enough to show that a transformation is not linear. Passing the test at a few chosen vectors shows nothing: the two properties must hold for all vectors and all scalars.     "
},
{
  "id": "def-transformation",
  "level": "2",
  "url": "sec-transformations.html#def-transformation",
  "type": "Definition",
  "number": "3.1",
  "title": "Transformation.",
  "body": " Transformation   A transformation is a function , sometimes written , and is called a transformation from to . The sets and are known as the domain and codomain of . If , then we say is a transformation of .   "
},
{
  "id": "rem-what-is-a-function",
  "level": "2",
  "url": "sec-transformations.html#rem-what-is-a-function",
  "type": "Remark",
  "number": "3.2",
  "title": "What do we mean by a function?",
  "body": " What do we mean by a function?  Informally, a function is a rule that assigns exactly one vector of to each vector of . We use the notation to mean the transformation applied to the vector .  "
},
{
  "id": "def-matrix-transformation",
  "level": "2",
  "url": "sec-transformations.html#def-matrix-transformation",
  "type": "Definition",
  "number": "3.3",
  "title": "Matrix Transformation.",
  "body": " Matrix Transformation   If acts by matrix multiplication of a matrix ( ), we call a matrix transformation , and write . The vector is called the image of , and the set of all images is called the range of .   "
},
{
  "id": "eg-matrix-transformation",
  "level": "2",
  "url": "sec-transformations.html#eg-matrix-transformation",
  "type": "Example",
  "number": "3.4",
  "title": "A Matrix Transformation from <span class=\"process-math\">\\(\\R^3\\)<\/span> to <span class=\"process-math\">\\(\\R^4\\)<\/span>.",
  "body": " A Matrix Transformation from to   Consider defined by Find the vector that transforms to, and show that is a matrix transformation.     transforms to . Separating the three variables shows that is a matrix transformation:    "
},
{
  "id": "eg-attainable-outputs",
  "level": "2",
  "url": "sec-transformations.html#eg-attainable-outputs",
  "type": "Example",
  "number": "3.5",
  "title": "Which Outputs Occur, and from Which Input?",
  "body": " Which Outputs Occur, and from Which Input?   Let be the transformation of , and let be a proposed output.     Determine exactly when has a solution, and find every input when it does.    Show that your condition is sufficient as well as necessary.    The output has four entries. Do they record four independent pieces of information about the input?        (a) The equation is the linear system . Row reduce its augmented matrix: The last row reads , so the system is consistent exactly when . In that case every column of has a pivot, there is no free variable, and there is exactly one input:    (b) The condition is necessary because of the last row. It is sufficient because, when , the input found in (a) really does produce :    (c) No. The fourth entry of every output is the negative of the third, since , so it repeats what the third entry already says. The range of is the set of vectors of with , not all of . For example, is an output, and the formula in (a) returns its input , whereas is not an output of any input.  Two separate facts appeared here: every output that occurs comes from only one input, and not every vector of the codomain occurs. The next section gives each of them a name.   "
},
{
  "id": "def-equality-of-transformations",
  "level": "2",
  "url": "sec-transformations.html#def-equality-of-transformations",
  "type": "Definition",
  "number": "3.6",
  "title": "Equality of Transformations.",
  "body": " Equality of Transformations   Suppose and are transformations. Then if and only if for every .   "
},
{
  "id": "eg-transformation-by-multiplication",
  "level": "2",
  "url": "sec-transformations.html#eg-transformation-by-multiplication",
  "type": "Example",
  "number": "3.7",
  "title": "Transformation by Matrix Multiplication.",
  "body": " Transformation by Matrix Multiplication   Consider the matrix . By matrix multiplication, transforms vectors in into vectors in . Describe the effect on a general vector, and compute the image of .    Transforming a general vector by looks like this: For example,    "
},
{
  "id": "fig-transformation-schematic",
  "level": "2",
  "url": "sec-transformations.html#fig-transformation-schematic",
  "type": "Figure",
  "number": "3.8",
  "title": "",
  "body": " A transformation sends a vector in 3-space to its image in the plane.     "
},
{
  "id": "eg-recovering-the-input",
  "level": "2",
  "url": "sec-transformations.html#eg-recovering-the-input",
  "type": "Example",
  "number": "3.9",
  "title": "Recovering the Input from the Output.",
  "body": " Recovering the Input from the Output   Let be the transformation of , and suppose that only the output is observed.     Find every input whose output is . Which coordinate of the input cannot be recovered, and which are determined?    A second instrument records . Do the three numbers , , determine the input? Give formulas for it and verify them.    Explain why recording instead would not repair the loss of information.        (a) Row reduce the augmented matrix of : The third column has no pivot, so is free: The output determines and , and it says nothing about .   (b) Yes. The three readings give three equations: Now every column has a pivot, so the input is unique: To verify the new formula, note that , so . For instance, the input gives , , , and the formulas return , , .   (c) With the third row of the augmented matrix is , and the same row operations end with The third column still has no pivot, so remains free. This reading can be computed from the other two, because ; it repeats what is already known. A new reading helps only if it involves .   "
},
{
  "id": "def-linear-transformation",
  "level": "2",
  "url": "sec-transformations.html#def-linear-transformation",
  "type": "Definition",
  "number": "3.10",
  "title": "Linear Transformation.",
  "body": " Linear Transformation   A transformation is a linear transformation if it satisfies the following two properties for all and all scalars .      (preservation of addition).     (preservation of scalar multiplication).      "
},
{
  "id": "fig-rotation-is-linear",
  "level": "2",
  "url": "sec-transformations.html#fig-rotation-is-linear",
  "type": "Figure",
  "number": "3.11",
  "title": "",
  "body": " A rotation is a linear transformation. Rotating the plane carries the parallelogram on and to the parallelogram on and , so the rotated diagonal is the diagonal of the new parallelogram. A rotation also carries a line through the origin to a line through the origin and does not change lengths, so for every scalar .   "
},
{
  "id": "thm-linear-transformation-properties",
  "level": "2",
  "url": "sec-transformations.html#thm-linear-transformation-properties",
  "type": "Theorem",
  "number": "3.12",
  "title": "Properties of Linear Transformations.",
  "body": " Properties of Linear Transformations   Let be a linear transformation, and let .      , implying , so preserves the zero vector.     , implying , so preserves the negative of a vector.    Suppose are vectors in and for some . Then i.e., preserves linear combinations.       Each part uses only the two properties in .     Preservation of scalar multiplication with the scalar gives . On the left, is the zero vector of . On the right, times any vector of is the zero vector of . Hence .    Preservation of scalar multiplication with the scalar gives . Since and , this says .    For two vectors, use preservation of addition and then preservation of scalar multiplication: For vectors, split off the last term in the same way, and repeat the step on the shorter sum that remains. After steps every term has been split off, which gives       "
},
{
  "id": "eg-transformation-from-values",
  "level": "2",
  "url": "sec-transformations.html#eg-transformation-from-values",
  "type": "Example",
  "number": "3.13",
  "title": "Determining a Transformation from Two Values.",
  "body": " Determining a Transformation from Two Values   Let be a linear transformation such that Find .    First, we need to see if can be written as a linear combination of and . Solving : so and ; that is,   Then we use property (3) of :    "
},
{
  "id": "thm-matrix-transformations-linear",
  "level": "2",
  "url": "sec-transformations.html#thm-matrix-transformations-linear",
  "type": "Theorem",
  "number": "3.14",
  "title": "Every Matrix Transformation Is a Linear Transformation.",
  "body": " Every Matrix Transformation Is a Linear Transformation   Every matrix transformation is a linear transformation.    Consider the matrix transformation . We will show that such a transformation is in fact linear, i.e., it preserves addition and scalar multiplication.   (1) Preservation of addition. Let be with columns , and let . Then, by ,    (2) Preservation of scalar multiplication. Let and . Then    "
},
{
  "id": "thm-linear-is-matrix-transformation",
  "level": "2",
  "url": "sec-transformations.html#thm-linear-is-matrix-transformation",
  "type": "Theorem",
  "number": "3.15",
  "title": "Every Linear Transformation Is a Matrix Transformation.",
  "body": " Every Linear Transformation Is a Matrix Transformation   Let be a linear transformation. Then is a matrix transformation. Furthermore, is induced by the unique matrix where is the th column of the identity matrix , which has s on its diagonal and s everywhere else, and is the th column of .    Let have the entries . Then . Since preserves linear combinations ( ), by . So is a matrix transformation.  To see that is unique, suppose that for all . Then , which is the th column of . So and have the same columns, and .   "
},
{
  "id": "eg-matrix-of-linear-transformation",
  "level": "2",
  "url": "sec-transformations.html#eg-matrix-of-linear-transformation",
  "type": "Example",
  "number": "3.16",
  "title": "Finding the Matrix of a Linear Transformation.",
  "body": " Finding the Matrix of a Linear Transformation   Let be the linear transformation defined by Find the matrix of .    The columns of are and , and By ,   Note that in fact    "
},
{
  "id": "eg-linear-or-not",
  "level": "2",
  "url": "sec-transformations.html#eg-linear-or-not",
  "type": "Example",
  "number": "3.17",
  "title": "Linear or Not?",
  "body": " Linear or Not?   Let and be the transformations defined by Determine whether these transformations are linear or not and, if possible, find the matrix corresponding to the transformation.     is NOT linear, since it does not preserve the negative of a vector ( ): so whenever .   is a linear transformation, since Hence is a matrix transformation, and every matrix transformation is a linear transformation ( ). By , the columns of its matrix are the images of and :   One can also show that is a linear transformation by showing that it preserves vector addition and scalar multiplication. Let and , and let . Then Note that the downside of this method is that it does not provide the matrix .   "
},
{
  "id": "eg-not-a-matrix-transformation",
  "level": "2",
  "url": "sec-transformations.html#eg-not-a-matrix-transformation",
  "type": "Example",
  "number": "3.18",
  "title": "Transformations That Are Not Matrix Transformations.",
  "body": " Transformations That Are Not Matrix Transformations   Can you come up with an example of a transformation that is NOT a matrix transformation? Explain why it is not a matrix transformation.    As an example, consider defined by . You can easily check that does not preserve , since , and hence it is not a linear transformation ( ), so by it is not a matrix transformation.  Also, we cannot find a matrix such that for all we have . Again consider . Then , which is impossible.  As another example, consider defined by . If such an existed, then would require for all , which is not possible.   "
},
{
  "id": "eg-incomplete-linearity-test",
  "level": "2",
  "url": "sec-transformations.html#eg-incomplete-linearity-test",
  "type": "Example",
  "number": "3.19",
  "title": "Passing a Few Checks Is Not Enough.",
  "body": " Passing a Few Checks Is Not Enough   For real numbers and , define by      Determine exactly which and make a linear transformation.    Take and . Show that , and , and that is still not linear.    A matrix is determined by its columns, and the columns are the images of and . Why does this not show that the of part (b) is the transformation ?        (a) A linear transformation preserves the zero vector ( ), and , so is necessary. With , Preservation of scalar multiplication requires , so is necessary too. Conversely, when we have , the matrix transformation of , which is linear by . Hence is linear exactly when .   (b) The term vanishes when and when , so Yet is not linear, by part (a): .   (c) The statement about columns is a statement about linear transformations ( ). If is known to be linear, then by , so the two basis images determine . For a function that is not known to be linear, that step is not available. The matrix with columns and is , and its transformation sends to itself, while sends it to .  One failed instance, as in , is enough to show that a transformation is not linear. Passing the test at a few chosen vectors shows nothing: the two properties must hold for all vectors and all scalars.   "
},
{
  "id": "sec-injections-surjections",
  "level": "1",
  "url": "sec-injections-surjections.html",
  "type": "Section",
  "number": "3.2",
  "title": "One-to-One and Onto Transformations",
  "body": " One-to-One and Onto Transformations   Two questions can be asked of any transformation: does it ever send two different inputs to the same output, and does it reach every possible output? For matrix transformations both questions reduce to facts about the matrix that we already know how to check.  Several figures in this section are interactive. Click and drag the head of the input vector or the output vector to explore the transformation; drag inside a three-dimensional pane to rotate it. The handle can also be moved with the keyboard (press Tab to reach it, then the arrow keys), and the Animate button plays a short demonstration. The deep wine objects always show the solution set of , and the olive green objects show the range of .    One-to-One Transformations   Injective (One-to-One) Linear Transformation   Let be a linear transformation, and let and be in . We say that is an injection or is one-to-one if implies . Equivalently, if , then .     Which transformation is an injection? On the left, two different inputs share an output, so the transformation is not one-to-one. On the right, distinct inputs have distinct outputs.                        \\text{not one-to-one}                   \\text{one-to-one}                              One-to-One and the Trivial Solution   Let be an matrix and let be a vector of length . Then the transformation induced by , , is one-to-one if and only if implies .    The statement has two directions, and each needs its own argument.   First direction.  Assume that is one-to-one. We show that implies .  Let be an element of such that , that is, . Since is a linear transformation, we also have ( ). So , and because is one-to-one, .   Second direction.  Assume that implies . We show that is one-to-one, that is, that implies .  Let and be elements of such that , that is, . Then . By the assumption, applied to the vector , this implies , or . Hence is one-to-one.     True or False?   Let , where is an matrix, and assume that is injective. Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     For every , there exists one solution for the equation .    False. For example, let and , which is a one-to-one transformation. Now, for , the system has no solution, since the augmented matrix is and therefore the system is inconsistent.       has only the trivial solution.    True. See .      The columns of are linearly independent.    True. Combine with . Note that If has only the trivial solution, it means that none of the columns of can be written as a linear combination of the rest of them, since if for example could be written as a linear combination this gives , which contradicts the fact that has only the trivial solution.      Which Transformation Is an Injection?     Reflection in the -axis in .  Projection into the -axis in .    .        (A) The corresponding matrix is and the system has only the trivial solution, hence this is an injection ( ).   (B) Similarly, , whereas has non-trivial solutions, hence this is NOT an injection.   (C) Again ; however, has a free parameter and therefore (C) is not an injection. For example,      A One-to-One Transformation, Seen Geometrically   Let be the matrix transformation , where . Is one-to-one?    Row reducing gives so there is a pivot in every column. Hence has only the trivial solution, and is one-to-one by .   The transformation for . Click and drag the head of the input vector on the left: different inputs always produce different outputs on the right, so is one-to-one. The deep wine dot on the left is the solution set of : it is a single point. The olive green plane on the right is the range of .     Explore the same transformation with the keyboard: focus the head of and use the arrow keys, or drag either vector.       A Transformation That Is Not One-to-One, Seen Geometrically   Let be the matrix transformation , where . Is one-to-one?    The matrix is already in reduced row echelon form, and the third column has no pivot. Solving with free variable gives and , so the solution set is Taking produces the nontrivial solution so two different inputs share the output , and is not one-to-one.   The transformation for . The deep wine line on the left is the solution set of , namely all multiples of . Click and drag the head of along this line: the output stays at , so sends infinitely many inputs to the same output.       Wide Matrices Are Never One-to-One  If is an matrix with more columns than rows ( ), then cannot have a pivot in every column: there is at most one pivot per row, and there are fewer rows than columns. Hence has a free variable, and the transformation is never one-to-one ( ). This is why the transformation in had no chance: a transformation from a bigger space to a smaller space must collapse different inputs together.     Onto Transformations   Surjection (Onto)   Let be a linear transformation. We say that is a surjection or onto if, for every , there exists an such that .     Which transformation is a surjection? On the left every element of the codomain is hit; on the right one element is missed, so the transformation is not onto.                        \\text{onto}                   \\text{not onto}                              A Transformation That Is Not Onto   Let be the linear transformation defined by for all . Determine whether is a surjective transformation or not.    Every image has second entry , so no vector with a nonzero second entry is in the range. For instance, is never an image. Hence is not a surjection.     Which Transformation Is a Surjection?       with .     , where .        (I) By , the matrix is The system , or will always have a solution, since has two leading ones and three variables, one of which is a free variable. Hence is a surjection.   (II) The system , or has no solution for , which means is not a surjection.     An Onto Transformation, and What One More Measurement Adds   Let be the matrix transformation of , with , so that .     For an arbitrary output , describe every input with . Is onto?    A further instrument records , where , , are fixed real numbers. For which , , do the three readings , , determine the input uniquely?    In the exceptional case, which values of are possible, and what freedom remains?    Give one informative instrument and one redundant instrument.        (a) The augmented matrix of , is already in reduced row echelon form. There is a pivot in every row, so no row of the form with can occur: the system is consistent for every and ( ), and is onto. The third column has no pivot, so is free and Every output comes from a whole line of inputs: one particular input plus the line of inputs with output found in , exactly as predicts.   (b) The new reading adds a third row: If , every column has a pivot and the input is unique:    (c) If , the last row is . When the system is inconsistent: no input produces those three readings. When the row is zero, and the whole line of part (a) remains. So the only possible reading is , and it removes none of the freedom.   (d) Recording itself, , is informative, since : then , , . Recording , , is redundant, since : this reading is always .  The number is the reading of the instrument on , the direction of the line in part (a). An instrument is informative exactly when it does not vanish on that direction, that is, when it can tell apart the inputs that cannot.   The transformation for . Click and drag the head of the output vector anywhere on the right: the demo always finds an input with , because every vector in is an output of .       One-to-One but Not Onto: What the Output Remembers   Let be the matrix transformation of , with , so that .     Find exactly which vectors are outputs of , and recover every input in that case. Is onto?    Use part (a) to explain again why is one-to-one.    Suppose one of the three output entries is lost. In each of the three cases, decide whether the two remaining entries still determine the input, and give formulas for it.    How can miss most vectors of and yet lose no information about its input?        (a) Row reduce the augmented matrix of : The system is consistent exactly when . So the range of is the plane in , a two-dimensional slice of the three-dimensional codomain. For instance, has , so it is not an output, and is not onto. (Alternatively: has only two pivots, so it cannot have a pivot in every one of its three rows.) When , the input is    (b) Both columns have a pivot, so there is no free variable: every output in the range comes from exactly one input. This is the conclusion of , now with a formula for the input.   (c) Each case leaves two equations in and .      Third entry lost.       Second entry lost. The two remaining equations are and , so .     First entry lost.       Each coefficient matrix has two pivots, so the input is determined in every case. Any one of the three entries can be lost without losing the input.   (d) The three entries of an output always satisfy , so they carry only two independent numbers, exactly as many as the input has. Being onto is a question about the codomain: here contains vectors off the plane. Being one-to-one is a question about the inputs: here no two of them share an output. Neither property decides the other.   The transformation for . The range of is the olive green plane on the right, which is smaller than the codomain . Click and drag the head of off the olive green plane: the equation becomes inconsistent, so such a is not an output of .       Tall Matrices Are Never Onto  If is an matrix with more rows than columns ( ), then cannot have a pivot in every row: there is at most one pivot per column, and there are fewer columns than rows. Hence the transformation is never onto. This is the mirror image of : a transformation from a smaller space into a bigger space cannot fill up its codomain.     One-to-One and Onto Together  Both properties are read off from the pivots of :      is one-to-one if and only if has a pivot in every column , that is, if and only if the columns of are linearly independent ( and ).     is onto if and only if has a pivot in every row , that is, if and only if the columns of span ( ).     A transformation can have either property without the other, both, or neither. For instance, the transformation of is one-to-one but not onto: each vector with is the output of exactly one input, and no other vector of is an output at all. The examples below complete the picture.   A Transformation That Is Neither One-to-One Nor Onto   Let be the matrix transformation , where . Show that is neither one-to-one nor onto.    Row reducing, so has a single pivot. There is no pivot in the second or third column, so has two free variables and is not one-to-one: the solution set of is the entire plane . There is also no pivot in the second row, so is not onto: the range is , a line in , since every column of is a multiple of . For example, is not on this line, so has no solution.   The transformation for . The deep wine plane on the left is the solution set of for the current ; since it contains more than one point, is not one-to-one. The olive green line on the right is the range of ; since it is smaller than , is not onto. Click and drag the head of off the line to make the equation inconsistent.       Projection into the -Plane Is Neither   Let be projection into the -plane, that is, Show that is neither one-to-one nor onto.    First find the matrix ( ). Since , and ,    Not one-to-one. The system reads , , and , so is a free variable and the solutions are the whole -axis. There are nontrivial solutions, so by  is not one-to-one. Concretely, two different inputs with the same image. This is exactly what projection does: it forgets the height .   Not onto. Every output has third entry , so the range of is the -plane , which is smaller than the codomain . For instance has no preimage: the third equation of reads , so the system is inconsistent.  Both failures are visible in the pivots: is in reduced row-echelon form and has only two pivots, so it has neither a pivot in every column nor a pivot in every row. For a square matrix the two failures always come together ( ).   Projection into the -plane, with . The deep wine vertical line on the left is the solution set of : an entire line of inputs shares one image, so is not one-to-one. The olive green horizontal plane on the right is the range of , which is smaller than . Click and drag the head of off that plane and the equation becomes inconsistent, so is not onto either.       A Transformation That Is Both One-to-One and Onto   Let be the matrix transformation , where . Show that is both one-to-one and onto.    Row reducing, so has a pivot in every column ( is one-to-one) and in every row ( is onto). In fact, for every the equation has exactly one solution, as can be checked by multiplying the two matrices. (We will study such invertible matrices in detail later.)   The transformation for . Click and drag the head of either vector: every output comes from exactly one input , so is one-to-one and onto. The olive green region on the right is the range of , which is all of .       Square Matrices: One-to-One Equals Onto  For an matrix , having a pivot in every column is the same as having pivots, which is the same as having a pivot in every row. So for a square matrix, the transformation is one-to-one if and only if it is onto. For non-square matrices the two properties are independent except that, by and , a wide matrix is never one-to-one and a tall matrix is never onto.    "
},
{
  "id": "def-injective",
  "level": "2",
  "url": "sec-injections-surjections.html#def-injective",
  "type": "Definition",
  "number": "3.20",
  "title": "Injective (One-to-One) Linear Transformation.",
  "body": " Injective (One-to-One) Linear Transformation   Let be a linear transformation, and let and be in . We say that is an injection or is one-to-one if implies . Equivalently, if , then .   "
},
{
  "id": "fig-injection-schematic",
  "level": "2",
  "url": "sec-injections-surjections.html#fig-injection-schematic",
  "type": "Figure",
  "number": "3.21",
  "title": "",
  "body": " Which transformation is an injection? On the left, two different inputs share an output, so the transformation is not one-to-one. On the right, distinct inputs have distinct outputs.                        \\text{not one-to-one}                   \\text{one-to-one}                            "
},
{
  "id": "thm-injective-iff-trivial",
  "level": "2",
  "url": "sec-injections-surjections.html#thm-injective-iff-trivial",
  "type": "Theorem",
  "number": "3.22",
  "title": "One-to-One and the Trivial Solution.",
  "body": " One-to-One and the Trivial Solution   Let be an matrix and let be a vector of length . Then the transformation induced by , , is one-to-one if and only if implies .    The statement has two directions, and each needs its own argument.   First direction.  Assume that is one-to-one. We show that implies .  Let be an element of such that , that is, . Since is a linear transformation, we also have ( ). So , and because is one-to-one, .   Second direction.  Assume that implies . We show that is one-to-one, that is, that implies .  Let and be elements of such that , that is, . Then . By the assumption, applied to the vector , this implies , or . Hence is one-to-one.   "
},
{
  "id": "eg-injective-true-false",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-injective-true-false",
  "type": "Example",
  "number": "3.23",
  "title": "True or False?",
  "body": " True or False?   Let , where is an matrix, and assume that is injective. Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     For every , there exists one solution for the equation .    False. For example, let and , which is a one-to-one transformation. Now, for , the system has no solution, since the augmented matrix is and therefore the system is inconsistent.       has only the trivial solution.    True. See .      The columns of are linearly independent.    True. Combine with . Note that If has only the trivial solution, it means that none of the columns of can be written as a linear combination of the rest of them, since if for example could be written as a linear combination this gives , which contradicts the fact that has only the trivial solution.    "
},
{
  "id": "eg-which-are-injections",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-which-are-injections",
  "type": "Example",
  "number": "3.24",
  "title": "Which Transformation Is an Injection?",
  "body": " Which Transformation Is an Injection?     Reflection in the -axis in .  Projection into the -axis in .    .        (A) The corresponding matrix is and the system has only the trivial solution, hence this is an injection ( ).   (B) Similarly, , whereas has non-trivial solutions, hence this is NOT an injection.   (C) Again ; however, has a free parameter and therefore (C) is not an injection. For example,    "
},
{
  "id": "eg-injective-geometric",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-injective-geometric",
  "type": "Example",
  "number": "3.25",
  "title": "A One-to-One Transformation, Seen Geometrically.",
  "body": " A One-to-One Transformation, Seen Geometrically   Let be the matrix transformation , where . Is one-to-one?    Row reducing gives so there is a pivot in every column. Hence has only the trivial solution, and is one-to-one by .   The transformation for . Click and drag the head of the input vector on the left: different inputs always produce different outputs on the right, so is one-to-one. The deep wine dot on the left is the solution set of : it is a single point. The olive green plane on the right is the range of .     Explore the same transformation with the keyboard: focus the head of and use the arrow keys, or drag either vector.     "
},
{
  "id": "eg-not-injective-geometric",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-not-injective-geometric",
  "type": "Example",
  "number": "3.28",
  "title": "A Transformation That Is Not One-to-One, Seen Geometrically.",
  "body": " A Transformation That Is Not One-to-One, Seen Geometrically   Let be the matrix transformation , where . Is one-to-one?    The matrix is already in reduced row echelon form, and the third column has no pivot. Solving with free variable gives and , so the solution set is Taking produces the nontrivial solution so two different inputs share the output , and is not one-to-one.   The transformation for . The deep wine line on the left is the solution set of , namely all multiples of . Click and drag the head of along this line: the output stays at , so sends infinitely many inputs to the same output.     "
},
{
  "id": "rem-wide-never-injective",
  "level": "2",
  "url": "sec-injections-surjections.html#rem-wide-never-injective",
  "type": "Remark",
  "number": "3.30",
  "title": "Wide Matrices Are Never One-to-One.",
  "body": " Wide Matrices Are Never One-to-One  If is an matrix with more columns than rows ( ), then cannot have a pivot in every column: there is at most one pivot per row, and there are fewer rows than columns. Hence has a free variable, and the transformation is never one-to-one ( ). This is why the transformation in had no chance: a transformation from a bigger space to a smaller space must collapse different inputs together.  "
},
{
  "id": "def-surjective",
  "level": "2",
  "url": "sec-injections-surjections.html#def-surjective",
  "type": "Definition",
  "number": "3.31",
  "title": "Surjection (Onto).",
  "body": " Surjection (Onto)   Let be a linear transformation. We say that is a surjection or onto if, for every , there exists an such that .   "
},
{
  "id": "fig-surjection-schematic",
  "level": "2",
  "url": "sec-injections-surjections.html#fig-surjection-schematic",
  "type": "Figure",
  "number": "3.32",
  "title": "",
  "body": " Which transformation is a surjection? On the left every element of the codomain is hit; on the right one element is missed, so the transformation is not onto.                        \\text{onto}                   \\text{not onto}                            "
},
{
  "id": "eg-surjection-simple",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-surjection-simple",
  "type": "Example",
  "number": "3.33",
  "title": "A Transformation That Is Not Onto.",
  "body": " A Transformation That Is Not Onto   Let be the linear transformation defined by for all . Determine whether is a surjective transformation or not.    Every image has second entry , so no vector with a nonzero second entry is in the range. For instance, is never an image. Hence is not a surjection.   "
},
{
  "id": "eg-which-are-surjections",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-which-are-surjections",
  "type": "Example",
  "number": "3.34",
  "title": "Which Transformation Is a Surjection?",
  "body": " Which Transformation Is a Surjection?       with .     , where .        (I) By , the matrix is The system , or will always have a solution, since has two leading ones and three variables, one of which is a free variable. Hence is a surjection.   (II) The system , or has no solution for , which means is not a surjection.   "
},
{
  "id": "eg-surjective-geometric",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-surjective-geometric",
  "type": "Example",
  "number": "3.35",
  "title": "An Onto Transformation, and What One More Measurement Adds.",
  "body": " An Onto Transformation, and What One More Measurement Adds   Let be the matrix transformation of , with , so that .     For an arbitrary output , describe every input with . Is onto?    A further instrument records , where , , are fixed real numbers. For which , , do the three readings , , determine the input uniquely?    In the exceptional case, which values of are possible, and what freedom remains?    Give one informative instrument and one redundant instrument.        (a) The augmented matrix of , is already in reduced row echelon form. There is a pivot in every row, so no row of the form with can occur: the system is consistent for every and ( ), and is onto. The third column has no pivot, so is free and Every output comes from a whole line of inputs: one particular input plus the line of inputs with output found in , exactly as predicts.   (b) The new reading adds a third row: If , every column has a pivot and the input is unique:    (c) If , the last row is . When the system is inconsistent: no input produces those three readings. When the row is zero, and the whole line of part (a) remains. So the only possible reading is , and it removes none of the freedom.   (d) Recording itself, , is informative, since : then , , . Recording , , is redundant, since : this reading is always .  The number is the reading of the instrument on , the direction of the line in part (a). An instrument is informative exactly when it does not vanish on that direction, that is, when it can tell apart the inputs that cannot.   The transformation for . Click and drag the head of the output vector anywhere on the right: the demo always finds an input with , because every vector in is an output of .     "
},
{
  "id": "eg-not-surjective-geometric",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-not-surjective-geometric",
  "type": "Example",
  "number": "3.37",
  "title": "One-to-One but Not Onto: What the Output Remembers.",
  "body": " One-to-One but Not Onto: What the Output Remembers   Let be the matrix transformation of , with , so that .     Find exactly which vectors are outputs of , and recover every input in that case. Is onto?    Use part (a) to explain again why is one-to-one.    Suppose one of the three output entries is lost. In each of the three cases, decide whether the two remaining entries still determine the input, and give formulas for it.    How can miss most vectors of and yet lose no information about its input?        (a) Row reduce the augmented matrix of : The system is consistent exactly when . So the range of is the plane in , a two-dimensional slice of the three-dimensional codomain. For instance, has , so it is not an output, and is not onto. (Alternatively: has only two pivots, so it cannot have a pivot in every one of its three rows.) When , the input is    (b) Both columns have a pivot, so there is no free variable: every output in the range comes from exactly one input. This is the conclusion of , now with a formula for the input.   (c) Each case leaves two equations in and .      Third entry lost.       Second entry lost. The two remaining equations are and , so .     First entry lost.       Each coefficient matrix has two pivots, so the input is determined in every case. Any one of the three entries can be lost without losing the input.   (d) The three entries of an output always satisfy , so they carry only two independent numbers, exactly as many as the input has. Being onto is a question about the codomain: here contains vectors off the plane. Being one-to-one is a question about the inputs: here no two of them share an output. Neither property decides the other.   The transformation for . The range of is the olive green plane on the right, which is smaller than the codomain . Click and drag the head of off the olive green plane: the equation becomes inconsistent, so such a is not an output of .     "
},
{
  "id": "rem-tall-never-surjective",
  "level": "2",
  "url": "sec-injections-surjections.html#rem-tall-never-surjective",
  "type": "Remark",
  "number": "3.39",
  "title": "Tall Matrices Are Never Onto.",
  "body": " Tall Matrices Are Never Onto  If is an matrix with more rows than columns ( ), then cannot have a pivot in every row: there is at most one pivot per column, and there are fewer columns than rows. Hence the transformation is never onto. This is the mirror image of : a transformation from a smaller space into a bigger space cannot fill up its codomain.  "
},
{
  "id": "eg-neither-injective-nor-surjective",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-neither-injective-nor-surjective",
  "type": "Example",
  "number": "3.40",
  "title": "A Transformation That Is Neither One-to-One Nor Onto.",
  "body": " A Transformation That Is Neither One-to-One Nor Onto   Let be the matrix transformation , where . Show that is neither one-to-one nor onto.    Row reducing, so has a single pivot. There is no pivot in the second or third column, so has two free variables and is not one-to-one: the solution set of is the entire plane . There is also no pivot in the second row, so is not onto: the range is , a line in , since every column of is a multiple of . For example, is not on this line, so has no solution.   The transformation for . The deep wine plane on the left is the solution set of for the current ; since it contains more than one point, is not one-to-one. The olive green line on the right is the range of ; since it is smaller than , is not onto. Click and drag the head of off the line to make the equation inconsistent.     "
},
{
  "id": "eg-projection-xy-plane",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-projection-xy-plane",
  "type": "Example",
  "number": "3.42",
  "title": "Projection into the <span class=\"process-math\">\\(xy\\)<\/span>-Plane Is Neither.",
  "body": " Projection into the -Plane Is Neither   Let be projection into the -plane, that is, Show that is neither one-to-one nor onto.    First find the matrix ( ). Since , and ,    Not one-to-one. The system reads , , and , so is a free variable and the solutions are the whole -axis. There are nontrivial solutions, so by  is not one-to-one. Concretely, two different inputs with the same image. This is exactly what projection does: it forgets the height .   Not onto. Every output has third entry , so the range of is the -plane , which is smaller than the codomain . For instance has no preimage: the third equation of reads , so the system is inconsistent.  Both failures are visible in the pivots: is in reduced row-echelon form and has only two pivots, so it has neither a pivot in every column nor a pivot in every row. For a square matrix the two failures always come together ( ).   Projection into the -plane, with . The deep wine vertical line on the left is the solution set of : an entire line of inputs shares one image, so is not one-to-one. The olive green horizontal plane on the right is the range of , which is smaller than . Click and drag the head of off that plane and the equation becomes inconsistent, so is not onto either.     "
},
{
  "id": "eg-both-injective-and-surjective",
  "level": "2",
  "url": "sec-injections-surjections.html#eg-both-injective-and-surjective",
  "type": "Example",
  "number": "3.44",
  "title": "A Transformation That Is Both One-to-One and Onto.",
  "body": " A Transformation That Is Both One-to-One and Onto   Let be the matrix transformation , where . Show that is both one-to-one and onto.    Row reducing, so has a pivot in every column ( is one-to-one) and in every row ( is onto). In fact, for every the equation has exactly one solution, as can be checked by multiplying the two matrices. (We will study such invertible matrices in detail later.)   The transformation for . Click and drag the head of either vector: every output comes from exactly one input , so is one-to-one and onto. The olive green region on the right is the range of , which is all of .     "
},
{
  "id": "rem-square-injective-iff-surjective",
  "level": "2",
  "url": "sec-injections-surjections.html#rem-square-injective-iff-surjective",
  "type": "Remark",
  "number": "3.46",
  "title": "Square Matrices: One-to-One Equals Onto.",
  "body": " Square Matrices: One-to-One Equals Onto  For an matrix , having a pivot in every column is the same as having pivots, which is the same as having a pivot in every row. So for a square matrix, the transformation is one-to-one if and only if it is onto. For non-square matrices the two properties are independent except that, by and , a wide matrix is never one-to-one and a tall matrix is never onto.  "
},
{
  "id": "sec-special-transformations",
  "level": "1",
  "url": "sec-special-transformations.html",
  "type": "Section",
  "number": "3.3",
  "title": "Special Transformations of <span class=\"process-math\">\\(\\R^2\\)<\/span>",
  "body": " Special Transformations of   Rotations, reflections, projections, and shears are the geometric transformations of the plane one meets most often. Each is linear, and so each is given by a matrix. Because a linear transformation preserves linear combinations ( ), that matrix is completely determined by what the transformation does to the two standard basis vectors and ( ).    Rotations in   Rotation   The transformation denotes counterclockwise rotation about the origin through an angle of .     Question: Is a linear transformation?  Yes. It has the two properties of , as the animation in shows. Rotating the whole plane rigidly about the origin carries the parallelogram determined by and to the parallelogram determined by and , so ; preserves vector addition. Likewise, rotating a vector and then scaling it by gives the same result as scaling first and then rotating, so ; preserves scalar multiplication.   To find the matrix, we only need the images of and . Rotating counterclockwise through lands on the point at angle on the unit circle, and rotating lands a further quarter turn along:    The images of the standard basis vectors under . These two columns are exactly the columns of the rotation matrix.           \\theta     \\theta     \\vec{e}_1     \\vec{e}_2     R_\\theta(\\vec{e}_1)     R_\\theta(\\vec{e}_2)                    Therefore the matrix of is    A Quarter Turn   The transformation denotes a counterclockwise rotation about the origin through an angle of radians. Find the matrix of .     so that   For instance, with we get . As expected for a quarter turn, the dot product is zero:      A quarter turn sends to ; the two vectors are perpendicular.              \\vec{x}     R_{\\pi\/2}(\\vec{x})                 Twice Gives a Half Turn: Must It Be a Quarter Turn?   For each nonzero real number , let be the transformation      Show that applying twice sends every vector to its negative: .    Does it follow that is a quarter turn? Determine exactly which make a rotation through a quarter turn, and say which way it turns.    Give a concrete counterexample to the claim: if applying a linear transformation twice gives a half turn, then the transformation is a quarter turn.         (a) Apply the rule twice: This holds for every . Sending each vector to its negative is the half turn .   (b) No. is the matrix transformation with matrix A rotation does not change the length of a vector. Since and have length , a rotation needs and , that is, . For the matrix is , the counterclockwise quarter turn of . For it is , the matrix of , the clockwise quarter turn. For every other , is not a rotation.   (c) Take , so . By part (a), applying twice gives the half turn. But has length , so is not a rotation. It does not even turn every vector through a right angle: for , unlike the check at the end of .  The identity is satisfied by many transformations. What singles out the quarter turns among them is geometric: a rotation also preserves lengths.     The transformation applied twice to . The second image is , a half turn from , but the first step is not a quarter turn: the angle between and is not a right angle, and the two vectors have different lengths.          \\approx 121^\\circ     \\vec{x}     T_2(\\vec{x})     T_2(T_2(\\vec{x})) = -\\vec{x}                   Reflections in   Reflection in the -Axis and in the Line    Reflection in the -axis transforms to , and reflection in the line transforms to . Find the matrix of each reflection.    Two reflections can be read directly from what they do to coordinates. In each case the columns of the matrix are and .      Reflection in the -axis transforms to . Here and , so .     Reflection in the line transforms to . Here and , so .     Both are matrix transformations, with .     The two reflections, each applied to a vector . In both pictures the dashed segment from the vector to its image meets the mirror at a right angle and is cut in half by it.           x  y          \\begin{bmatrix} a \\\\ b \\end{bmatrix}     \\begin{bmatrix} a \\\\ -b \\end{bmatrix}   \\text{(a) reflection in the } x\\text{-axis}       x  y     y=x          \\begin{bmatrix} a \\\\ b \\end{bmatrix}     \\begin{bmatrix} b \\\\ a \\end{bmatrix}   \\text{(b) reflection in the line } y = x                           Reflection in the Line   The reflection in the line is a linear transformation. Find the matrix corresponding to this transformation.    Let us denote the reflection in the line by . We need to compute and .  Let be the angle the line makes with the positive -axis. The point lies on the line and is at distance from the origin, so   Reflecting in that line rotates it through , so    Exercise. Show that , and hence that the matrix corresponding to is      Reflection in the line . The line makes an angle with the -axis, so is carried to the vector at angle .          y=mx     \\theta     2\\theta     \\vec{e}_1     Q_m(\\vec{e}_1)                   Finding the Mirror from One Vector and Its Image   An unknown reflection in a line through the origin sends to .     Find one direction that fixes and one direction that reverses, and determine the mirror line.    Find the matrix of from those two directions, without the formula of . Then compare with that formula.    Verify that , and that for every .        (a) Reflecting twice in the same line returns every vector to where it started, so : the reflection interchanges and . Since is linear ( ), So fixes and reverses . A reflection fixes exactly the vectors on its mirror, so the mirror is the line through , namely . As a check, the reversed direction is perpendicular to the mirror: .   (b) Write a general vector as and solve for and : So and . By linearity, and because and , and the matrix of is . The formula of with gives , the same matrix.   (c) First, Second, for ,   The directions and are the natural ones here: because interchanges and , their sum does not change and their difference changes sign. No slope had to be guessed.     The reflection that interchanges and . The sum lies along the mirror , and the difference , drawn from the tip of to the tip of , is perpendicular to it.          y=3x         \\vec{u}-\\vec{v}         \\vec{u}     \\vec{v}     \\vec{u}+\\vec{v}                      Reflection through the Origin, Projections, and Shears   Reflection through the Origin   Reflection through the origin sends to . Find its matrix . Which rotation is this transformation?    The matrix is This can also be thought of as , since by       Reflection through the origin sends to , which is also where a half turn about the origin carries it.          \\pi     \\vec{x}     T(\\vec{x}) = -\\vec{x}                 Projection into the -Axis   Projection into the -axis sends to , flattening the whole plane onto the -axis. Find its matrix . Is this projection one-to-one?    Since and ,   Note the contrast with : a reflection is one-to-one ( ), while this projection is not, since every vector has the same image regardless of .     Projection into the -axis. The vectors and end on the same vertical line, so they have the same image .           \\vec{x}     \\vec{w}     T(\\vec{x}) = T(\\vec{w})                  Projection into the -axis, . The deep wine vertical line on the left is the set of all inputs with the same image as ; the olive green line on the right is the range, just the -axis. Click and drag either vector.     A Projection Built from What It Fixes and What It Collapses   Let be a real number. Consider the linear transformations that fix and send to zero:      For which does such a transformation exist, and when is it unique?    When it exists, find its matrix, its range, and the set of inputs it sends to .    Show that for every . Is one-to-one? Is it onto?        (a) If , the two requirements concern the same nonzero vector, which would have to be both fixed and sent to zero. No such exists.  Let . Write a general vector as and solve for and : Since , there is a pivot in every row and every column, so every vector has exactly one such expression: Linearity ( ) then leaves no choice: So there is at most one such . There is exactly one, because this formula is a matrix transformation, hence linear ( ), and it meets both requirements: gives , and gives .   (b) Reading off the coefficients of and , the matrix is Every output is a multiple of , and every such multiple is its own image, so the range is , the line . The inputs sent to are those with : the line , which is .   (c) For every the output is , and fixes , so  is not one-to-one, since the nonzero vector is sent to ( ). It is not onto, since is not a multiple of .  Applying a second time changes nothing, which is the characteristic behaviour of a projection. This one projects the plane onto the line along the direction . The projection of is built the same way: it fixes and sends to zero. For the collapsed direction is perpendicular to the line , and .     The projection for . The vector is carried to : its part along the line is removed, so slides parallel to that line until it reaches the line .          y=x     y=mx         T(\\vec{x})     \\vec{x}-T(\\vec{x})     \\vec{x}                    Vertical Shear   A vertical shear fixes and tilts : Find its matrix , and describe what does to the plane.    The matrix is A shear leaves the vertical direction alone and slides each point vertically by an amount proportional to its -coordinate, carrying a square to a parallelogram of the same area.     A vertical shear with carries the unit square (left) to a parallelogram (right). The vector stays where it is, and is tilted downward because . The dashed outline shows where the square was.            x  y     \\vec{e}_1     \\vec{e}_2      T         x  y     T(\\vec{e}_1) = \\begin{bmatrix} 1 \\\\ k \\end{bmatrix}     T(\\vec{e}_2) = \\vec{e}_2                             A vertical shear with , so . Drag : vertical vectors are fixed, everything else slides vertically. The solution set (deep wine) is always a single point and the range (olive green) is all of , so a shear is one-to-one and onto.     Horizontal Shear   A horizontal shear fixes and tilts : Find its matrix , compute , and describe what does to the plane.    The matrix and the image of a vector are This time it is the horizontal direction that is left alone: each point slides horizontally by an amount proportional to its -coordinate, and a square is again carried to a parallelogram of the same area.     A horizontal shear with carries the unit square (left) to a parallelogram (right). The vector stays where it is, and is tilted to the right because . The dashed outline shows where the square was.            x  y     \\vec{e}_1     \\vec{e}_2      T         x  y     T(\\vec{e}_1) = \\vec{e}_1     T(\\vec{e}_2) = \\begin{bmatrix} k \\\\ 1 \\end{bmatrix}                             "
},
{
  "id": "def-rotation",
  "level": "2",
  "url": "sec-special-transformations.html#def-rotation",
  "type": "Definition",
  "number": "3.47",
  "title": "Rotation.",
  "body": " Rotation   The transformation denotes counterclockwise rotation about the origin through an angle of .   "
},
{
  "id": "rem-rotation-is-linear",
  "level": "2",
  "url": "sec-special-transformations.html#rem-rotation-is-linear",
  "type": "Remark",
  "number": "3.48",
  "title": "Question: Is <span class=\"process-math\">\\(R_\\theta : \\R^2 \\to \\R^2\\)<\/span> a linear transformation?",
  "body": " Question: Is a linear transformation?  Yes. It has the two properties of , as the animation in shows. Rotating the whole plane rigidly about the origin carries the parallelogram determined by and to the parallelogram determined by and , so ; preserves vector addition. Likewise, rotating a vector and then scaling it by gives the same result as scaling first and then rotating, so ; preserves scalar multiplication.  "
},
{
  "id": "fig-rotation-basis",
  "level": "2",
  "url": "sec-special-transformations.html#fig-rotation-basis",
  "type": "Figure",
  "number": "3.49",
  "title": "",
  "body": " The images of the standard basis vectors under . These two columns are exactly the columns of the rotation matrix.           \\theta     \\theta     \\vec{e}_1     \\vec{e}_2     R_\\theta(\\vec{e}_1)     R_\\theta(\\vec{e}_2)                   "
},
{
  "id": "eg-rotation-quarter-turn",
  "level": "2",
  "url": "sec-special-transformations.html#eg-rotation-quarter-turn",
  "type": "Example",
  "number": "3.50",
  "title": "A Quarter Turn.",
  "body": " A Quarter Turn   The transformation denotes a counterclockwise rotation about the origin through an angle of radians. Find the matrix of .     so that   For instance, with we get . As expected for a quarter turn, the dot product is zero:    "
},
{
  "id": "fig-rotation-example",
  "level": "2",
  "url": "sec-special-transformations.html#fig-rotation-example",
  "type": "Figure",
  "number": "3.51",
  "title": "",
  "body": " A quarter turn sends to ; the two vectors are perpendicular.              \\vec{x}     R_{\\pi\/2}(\\vec{x})               "
},
{
  "id": "eg-half-turn-twice",
  "level": "2",
  "url": "sec-special-transformations.html#eg-half-turn-twice",
  "type": "Example",
  "number": "3.52",
  "title": "Twice Gives a Half Turn: Must It Be a Quarter Turn?",
  "body": " Twice Gives a Half Turn: Must It Be a Quarter Turn?   For each nonzero real number , let be the transformation      Show that applying twice sends every vector to its negative: .    Does it follow that is a quarter turn? Determine exactly which make a rotation through a quarter turn, and say which way it turns.    Give a concrete counterexample to the claim: if applying a linear transformation twice gives a half turn, then the transformation is a quarter turn.         (a) Apply the rule twice: This holds for every . Sending each vector to its negative is the half turn .   (b) No. is the matrix transformation with matrix A rotation does not change the length of a vector. Since and have length , a rotation needs and , that is, . For the matrix is , the counterclockwise quarter turn of . For it is , the matrix of , the clockwise quarter turn. For every other , is not a rotation.   (c) Take , so . By part (a), applying twice gives the half turn. But has length , so is not a rotation. It does not even turn every vector through a right angle: for , unlike the check at the end of .  The identity is satisfied by many transformations. What singles out the quarter turns among them is geometric: a rotation also preserves lengths.   "
},
{
  "id": "fig-half-turn-twice",
  "level": "2",
  "url": "sec-special-transformations.html#fig-half-turn-twice",
  "type": "Figure",
  "number": "3.53",
  "title": "",
  "body": " The transformation applied twice to . The second image is , a half turn from , but the first step is not a quarter turn: the angle between and is not a right angle, and the two vectors have different lengths.          \\approx 121^\\circ     \\vec{x}     T_2(\\vec{x})     T_2(T_2(\\vec{x})) = -\\vec{x}                "
},
{
  "id": "eg-reflection-x-axis",
  "level": "2",
  "url": "sec-special-transformations.html#eg-reflection-x-axis",
  "type": "Example",
  "number": "3.54",
  "title": "Reflection in the <span class=\"process-math\">\\(x\\)<\/span>-Axis and in the Line <span class=\"process-math\">\\(y = x\\)<\/span>.",
  "body": " Reflection in the -Axis and in the Line    Reflection in the -axis transforms to , and reflection in the line transforms to . Find the matrix of each reflection.    Two reflections can be read directly from what they do to coordinates. In each case the columns of the matrix are and .      Reflection in the -axis transforms to . Here and , so .     Reflection in the line transforms to . Here and , so .     Both are matrix transformations, with .   "
},
{
  "id": "fig-reflections-axis-diagonal",
  "level": "2",
  "url": "sec-special-transformations.html#fig-reflections-axis-diagonal",
  "type": "Figure",
  "number": "3.55",
  "title": "",
  "body": " The two reflections, each applied to a vector . In both pictures the dashed segment from the vector to its image meets the mirror at a right angle and is cut in half by it.           x  y          \\begin{bmatrix} a \\\\ b \\end{bmatrix}     \\begin{bmatrix} a \\\\ -b \\end{bmatrix}   \\text{(a) reflection in the } x\\text{-axis}       x  y     y=x          \\begin{bmatrix} a \\\\ b \\end{bmatrix}     \\begin{bmatrix} b \\\\ a \\end{bmatrix}   \\text{(b) reflection in the line } y = x                         "
},
{
  "id": "eg-reflection-y-mx",
  "level": "2",
  "url": "sec-special-transformations.html#eg-reflection-y-mx",
  "type": "Example",
  "number": "3.56",
  "title": "Reflection in the Line <span class=\"process-math\">\\(y = mx\\)<\/span>.",
  "body": " Reflection in the Line   The reflection in the line is a linear transformation. Find the matrix corresponding to this transformation.    Let us denote the reflection in the line by . We need to compute and .  Let be the angle the line makes with the positive -axis. The point lies on the line and is at distance from the origin, so   Reflecting in that line rotates it through , so    Exercise. Show that , and hence that the matrix corresponding to is    "
},
{
  "id": "fig-reflection-y-mx",
  "level": "2",
  "url": "sec-special-transformations.html#fig-reflection-y-mx",
  "type": "Figure",
  "number": "3.57",
  "title": "",
  "body": " Reflection in the line . The line makes an angle with the -axis, so is carried to the vector at angle .          y=mx     \\theta     2\\theta     \\vec{e}_1     Q_m(\\vec{e}_1)                 "
},
{
  "id": "eg-mirror-from-pair",
  "level": "2",
  "url": "sec-special-transformations.html#eg-mirror-from-pair",
  "type": "Example",
  "number": "3.58",
  "title": "Finding the Mirror from One Vector and Its Image.",
  "body": " Finding the Mirror from One Vector and Its Image   An unknown reflection in a line through the origin sends to .     Find one direction that fixes and one direction that reverses, and determine the mirror line.    Find the matrix of from those two directions, without the formula of . Then compare with that formula.    Verify that , and that for every .        (a) Reflecting twice in the same line returns every vector to where it started, so : the reflection interchanges and . Since is linear ( ), So fixes and reverses . A reflection fixes exactly the vectors on its mirror, so the mirror is the line through , namely . As a check, the reversed direction is perpendicular to the mirror: .   (b) Write a general vector as and solve for and : So and . By linearity, and because and , and the matrix of is . The formula of with gives , the same matrix.   (c) First, Second, for ,   The directions and are the natural ones here: because interchanges and , their sum does not change and their difference changes sign. No slope had to be guessed.   "
},
{
  "id": "fig-mirror-from-pair",
  "level": "2",
  "url": "sec-special-transformations.html#fig-mirror-from-pair",
  "type": "Figure",
  "number": "3.59",
  "title": "",
  "body": " The reflection that interchanges and . The sum lies along the mirror , and the difference , drawn from the tip of to the tip of , is perpendicular to it.          y=3x         \\vec{u}-\\vec{v}         \\vec{u}     \\vec{v}     \\vec{u}+\\vec{v}                   "
},
{
  "id": "eg-reflection-origin",
  "level": "2",
  "url": "sec-special-transformations.html#eg-reflection-origin",
  "type": "Example",
  "number": "3.60",
  "title": "Reflection through the Origin.",
  "body": " Reflection through the Origin   Reflection through the origin sends to . Find its matrix . Which rotation is this transformation?    The matrix is This can also be thought of as , since by     "
},
{
  "id": "fig-reflection-origin",
  "level": "2",
  "url": "sec-special-transformations.html#fig-reflection-origin",
  "type": "Figure",
  "number": "3.61",
  "title": "",
  "body": " Reflection through the origin sends to , which is also where a half turn about the origin carries it.          \\pi     \\vec{x}     T(\\vec{x}) = -\\vec{x}               "
},
{
  "id": "eg-projection-x-axis",
  "level": "2",
  "url": "sec-special-transformations.html#eg-projection-x-axis",
  "type": "Example",
  "number": "3.62",
  "title": "Projection into the <span class=\"process-math\">\\(x\\)<\/span>-Axis.",
  "body": " Projection into the -Axis   Projection into the -axis sends to , flattening the whole plane onto the -axis. Find its matrix . Is this projection one-to-one?    Since and ,   Note the contrast with : a reflection is one-to-one ( ), while this projection is not, since every vector has the same image regardless of .   "
},
{
  "id": "fig-projection-x-axis",
  "level": "2",
  "url": "sec-special-transformations.html#fig-projection-x-axis",
  "type": "Figure",
  "number": "3.63",
  "title": "",
  "body": " Projection into the -axis. The vectors and end on the same vertical line, so they have the same image .           \\vec{x}     \\vec{w}     T(\\vec{x}) = T(\\vec{w})                "
},
{
  "id": "fig-projection-x-interactive",
  "level": "2",
  "url": "sec-special-transformations.html#fig-projection-x-interactive",
  "type": "Figure",
  "number": "3.64",
  "title": "",
  "body": " Projection into the -axis, . The deep wine vertical line on the left is the set of all inputs with the same image as ; the olive green line on the right is the range, just the -axis. Click and drag either vector.   "
},
{
  "id": "eg-projection-from-directions",
  "level": "2",
  "url": "sec-special-transformations.html#eg-projection-from-directions",
  "type": "Example",
  "number": "3.65",
  "title": "A Projection Built from What It Fixes and What It Collapses.",
  "body": " A Projection Built from What It Fixes and What It Collapses   Let be a real number. Consider the linear transformations that fix and send to zero:      For which does such a transformation exist, and when is it unique?    When it exists, find its matrix, its range, and the set of inputs it sends to .    Show that for every . Is one-to-one? Is it onto?        (a) If , the two requirements concern the same nonzero vector, which would have to be both fixed and sent to zero. No such exists.  Let . Write a general vector as and solve for and : Since , there is a pivot in every row and every column, so every vector has exactly one such expression: Linearity ( ) then leaves no choice: So there is at most one such . There is exactly one, because this formula is a matrix transformation, hence linear ( ), and it meets both requirements: gives , and gives .   (b) Reading off the coefficients of and , the matrix is Every output is a multiple of , and every such multiple is its own image, so the range is , the line . The inputs sent to are those with : the line , which is .   (c) For every the output is , and fixes , so  is not one-to-one, since the nonzero vector is sent to ( ). It is not onto, since is not a multiple of .  Applying a second time changes nothing, which is the characteristic behaviour of a projection. This one projects the plane onto the line along the direction . The projection of is built the same way: it fixes and sends to zero. For the collapsed direction is perpendicular to the line , and .   "
},
{
  "id": "fig-projection-from-directions",
  "level": "2",
  "url": "sec-special-transformations.html#fig-projection-from-directions",
  "type": "Figure",
  "number": "3.66",
  "title": "",
  "body": " The projection for . The vector is carried to : its part along the line is removed, so slides parallel to that line until it reaches the line .          y=x     y=mx         T(\\vec{x})     \\vec{x}-T(\\vec{x})     \\vec{x}                  "
},
{
  "id": "eg-vertical-shear",
  "level": "2",
  "url": "sec-special-transformations.html#eg-vertical-shear",
  "type": "Example",
  "number": "3.67",
  "title": "Vertical Shear.",
  "body": " Vertical Shear   A vertical shear fixes and tilts : Find its matrix , and describe what does to the plane.    The matrix is A shear leaves the vertical direction alone and slides each point vertically by an amount proportional to its -coordinate, carrying a square to a parallelogram of the same area.   "
},
{
  "id": "fig-vertical-shear",
  "level": "2",
  "url": "sec-special-transformations.html#fig-vertical-shear",
  "type": "Figure",
  "number": "3.68",
  "title": "",
  "body": " A vertical shear with carries the unit square (left) to a parallelogram (right). The vector stays where it is, and is tilted downward because . The dashed outline shows where the square was.            x  y     \\vec{e}_1     \\vec{e}_2      T         x  y     T(\\vec{e}_1) = \\begin{bmatrix} 1 \\\\ k \\end{bmatrix}     T(\\vec{e}_2) = \\vec{e}_2                           "
},
{
  "id": "fig-shear-interactive",
  "level": "2",
  "url": "sec-special-transformations.html#fig-shear-interactive",
  "type": "Figure",
  "number": "3.69",
  "title": "",
  "body": " A vertical shear with , so . Drag : vertical vectors are fixed, everything else slides vertically. The solution set (deep wine) is always a single point and the range (olive green) is all of , so a shear is one-to-one and onto.   "
},
{
  "id": "eg-horizontal-shear",
  "level": "2",
  "url": "sec-special-transformations.html#eg-horizontal-shear",
  "type": "Example",
  "number": "3.70",
  "title": "Horizontal Shear.",
  "body": " Horizontal Shear   A horizontal shear fixes and tilts : Find its matrix , compute , and describe what does to the plane.    The matrix and the image of a vector are This time it is the horizontal direction that is left alone: each point slides horizontally by an amount proportional to its -coordinate, and a square is again carried to a parallelogram of the same area.   "
},
{
  "id": "fig-horizontal-shear",
  "level": "2",
  "url": "sec-special-transformations.html#fig-horizontal-shear",
  "type": "Figure",
  "number": "3.71",
  "title": "",
  "body": " A horizontal shear with carries the unit square (left) to a parallelogram (right). The vector stays where it is, and is tilted to the right because . The dashed outline shows where the square was.            x  y     \\vec{e}_1     \\vec{e}_2      T         x  y     T(\\vec{e}_1) = \\vec{e}_1     T(\\vec{e}_2) = \\begin{bmatrix} k \\\\ 1 \\end{bmatrix}                           "
},
{
  "id": "sec-matrix-operations",
  "level": "1",
  "url": "sec-matrix-operations.html",
  "type": "Section",
  "number": "4.1",
  "title": "Matrix Operations",
  "body": " Matrix Operations   We begin by fixing notation for matrices and defining the two most basic operations on them: addition and multiplication by a scalar.    Matrices and Terminology   Matrix   Let and be positive integers.  An matrix is a rectangular array of numbers having rows and columns. Such a matrix is said to have size  .  The number is the -entry of a matrix, which is the entry in row and column :      Diagonal, Identity, and Zero Matrices   Let be an matrix.    The entries are the diagonal entries of , and together they form the main diagonal of .  A matrix is square if .  The identity matrix  is the square matrix whose diagonal entries are all and whose other entries are all .  The zero matrix  is the matrix all of whose entries are .       Reading Entries off a Matrix   Let Identify the size of , the entry , and the main diagonal of .     is a matrix. The entry sits in row and column , so .  The main diagonal consists of the entries , , and , running from the upper-left corner to the lower-right corner of .     Zero and Identity Matrices   Write down the zero matrix and the identity matrix.    The zero matrix and the identity matrix are       Matrix Addition   Matrix Addition   Let and be two matrices. Then , where is the matrix defined by     Notice that matrix addition is only defined when the two matrices have the same size , and that addition is performed entry by entry.   Adding Two Matrices   Let and . Compute .       For instance, the -entry is .     Properties of Matrix Addition   Let , , and be matrices. Then the following properties hold.     (matrix addition is commutative).    (matrix addition is associative).    There exists an zero matrix, , such that (existence of an additive identity).    There exists an matrix such that (existence of an additive inverse).       Proof of (2)  The -entry of is which is equal to the -entry of , i.e., The two matrices therefore agree entry by entry, so they are equal.     Inherited from the Real Numbers  Each of these properties is inherited from the corresponding property of addition of real numbers, applied one entry at a time. The proof of (2) above is the model for the proofs of (1), (3), and (4).     Scalar Multiplication   Scalar Multiplication   Let be an matrix and let be a scalar. Then      Multiplying by a Scalar   Let . Compute .    If , then      Properties of Scalar Multiplication   Let , be matrices and let (scalars). Then the following properties hold.      (scalar multiplication distributes over matrix addition).     (scalar multiplication distributes over the addition of scalars).     (scalar multiplication is associative).     (existence of a multiplicative identity).        Combining Scalar Multiples   Simplify     Every matrix appearing here is a scalar multiple of ; indeed, . So by (2),      "
},
{
  "id": "def-matrix",
  "level": "2",
  "url": "sec-matrix-operations.html#def-matrix",
  "type": "Definition",
  "number": "4.1",
  "title": "Matrix.",
  "body": " Matrix   Let and be positive integers.  An matrix is a rectangular array of numbers having rows and columns. Such a matrix is said to have size  .  The number is the -entry of a matrix, which is the entry in row and column :    "
},
{
  "id": "def-matrix-vocabulary",
  "level": "2",
  "url": "sec-matrix-operations.html#def-matrix-vocabulary",
  "type": "Definition",
  "number": "4.2",
  "title": "Diagonal, Identity, and Zero Matrices.",
  "body": " Diagonal, Identity, and Zero Matrices   Let be an matrix.    The entries are the diagonal entries of , and together they form the main diagonal of .  A matrix is square if .  The identity matrix  is the square matrix whose diagonal entries are all and whose other entries are all .  The zero matrix  is the matrix all of whose entries are .     "
},
{
  "id": "eg-matrix-entries",
  "level": "2",
  "url": "sec-matrix-operations.html#eg-matrix-entries",
  "type": "Example",
  "number": "4.3",
  "title": "Reading Entries off a Matrix.",
  "body": " Reading Entries off a Matrix   Let Identify the size of , the entry , and the main diagonal of .     is a matrix. The entry sits in row and column , so .  The main diagonal consists of the entries , , and , running from the upper-left corner to the lower-right corner of .   "
},
{
  "id": "eg-zero-identity",
  "level": "2",
  "url": "sec-matrix-operations.html#eg-zero-identity",
  "type": "Example",
  "number": "4.4",
  "title": "Zero and Identity Matrices.",
  "body": " Zero and Identity Matrices   Write down the zero matrix and the identity matrix.    The zero matrix and the identity matrix are    "
},
{
  "id": "def-matrix-addition",
  "level": "2",
  "url": "sec-matrix-operations.html#def-matrix-addition",
  "type": "Definition",
  "number": "4.5",
  "title": "Matrix Addition.",
  "body": " Matrix Addition   Let and be two matrices. Then , where is the matrix defined by    "
},
{
  "id": "eg-matrix-addition",
  "level": "2",
  "url": "sec-matrix-operations.html#eg-matrix-addition",
  "type": "Example",
  "number": "4.6",
  "title": "Adding Two Matrices.",
  "body": " Adding Two Matrices   Let and . Compute .       For instance, the -entry is .   "
},
{
  "id": "thm-matrix-addition-properties",
  "level": "2",
  "url": "sec-matrix-operations.html#thm-matrix-addition-properties",
  "type": "Theorem",
  "number": "4.7",
  "title": "Properties of Matrix Addition.",
  "body": " Properties of Matrix Addition   Let , , and be matrices. Then the following properties hold.     (matrix addition is commutative).    (matrix addition is associative).    There exists an zero matrix, , such that (existence of an additive identity).    There exists an matrix such that (existence of an additive inverse).       Proof of (2)  The -entry of is which is equal to the -entry of , i.e., The two matrices therefore agree entry by entry, so they are equal.   "
},
{
  "id": "rem-addition-inherits",
  "level": "2",
  "url": "sec-matrix-operations.html#rem-addition-inherits",
  "type": "Remark",
  "number": "4.8",
  "title": "Inherited from the Real Numbers.",
  "body": " Inherited from the Real Numbers  Each of these properties is inherited from the corresponding property of addition of real numbers, applied one entry at a time. The proof of (2) above is the model for the proofs of (1), (3), and (4).  "
},
{
  "id": "def-scalar-multiplication",
  "level": "2",
  "url": "sec-matrix-operations.html#def-scalar-multiplication",
  "type": "Definition",
  "number": "4.9",
  "title": "Scalar Multiplication.",
  "body": " Scalar Multiplication   Let be an matrix and let be a scalar. Then    "
},
{
  "id": "eg-scalar-multiplication",
  "level": "2",
  "url": "sec-matrix-operations.html#eg-scalar-multiplication",
  "type": "Example",
  "number": "4.10",
  "title": "Multiplying by a Scalar.",
  "body": " Multiplying by a Scalar   Let . Compute .    If , then    "
},
{
  "id": "thm-scalar-multiplication-properties",
  "level": "2",
  "url": "sec-matrix-operations.html#thm-scalar-multiplication-properties",
  "type": "Theorem",
  "number": "4.11",
  "title": "Properties of Scalar Multiplication.",
  "body": " Properties of Scalar Multiplication   Let , be matrices and let (scalars). Then the following properties hold.      (scalar multiplication distributes over matrix addition).     (scalar multiplication distributes over the addition of scalars).     (scalar multiplication is associative).     (existence of a multiplicative identity).      "
},
{
  "id": "eg-combining-scalars",
  "level": "2",
  "url": "sec-matrix-operations.html#eg-combining-scalars",
  "type": "Example",
  "number": "4.12",
  "title": "Combining Scalar Multiples.",
  "body": " Combining Scalar Multiples   Simplify     Every matrix appearing here is a scalar multiple of ; indeed, . So by (2),    "
},
{
  "id": "sec-matrix-multiplication",
  "level": "1",
  "url": "sec-matrix-multiplication.html",
  "type": "Section",
  "number": "4.2",
  "title": "Matrix Multiplication",
  "body": " Matrix Multiplication   Unlike addition, the product of two matrices is not computed entry by entry. We define it one column at a time, and then extract a formula for a single entry of the product.    The Product of Two Matrices   Product of Two Matrices   Let be an matrix and let be an matrix, whose columns are . The product of and , with the columns computed as in , is      Question: What is the size of ?  Each column of is an vector, so each product is an vector. There are such columns, so is an matrix.  In particular, the product is defined only when the number of columns of equals the number of rows of : The two inner dimensions must match, and the outer dimensions give the size of the product.    Computing a Product Column by Column   Find the product of the matrices     Since is and is , the product is defined and has size . We compute for each of the three columns of :   Assembling these as the columns of the product gives       Computing the -Entry of a Product   The -Entry of a Product   Let be an matrix and be an matrix. Then the -entry of is given by     In words: the -entry of is obtained by pairing off row of against column of , multiplying corresponding terms, and adding the results.   Computing a Single Entry   Let Compute the entry without computing all of .    We pair row of against column of : This agrees with the -entry of the product computed in .      When Does a Product Exist?   A Product That Exists in Only One Order   Let   Does exist? If so, compute it.  Does exist? If so, compute it.       The product . The number of columns of is , which matches the number of rows of . So is defined and its size will be :    The product .  is not defined, since the number of columns in (namely ) is not the same as the number of rows in (namely ).     Matrix Multiplication Is Not Commutative   Let and .  Does exist? If so, compute it.  Does exist? If so, compute it.      Both matrices are , so both products are defined and both are :   Note that and are both defined; however, . Matrix multiplication is not commutative.      Properties of Matrix Multiplication   Properties of Matrix Multiplication   Let , , and be matrices of the appropriate sizes, and let be a scalar. Then the following properties hold.      (matrix multiplication distributes over matrix addition).     (matrix multiplication distributes over matrix addition).     (matrix multiplication is associative).    .        Commuting Matrices   Two matrices and are said to commute if .     A Sum of Commuting Matrices   Let , , and be matrices. Prove that if and commute with , then commutes with .    Suppose and . Then where properties (1) and (2) are those of . Hence and commute.     "
},
{
  "id": "def-matrix-product",
  "level": "2",
  "url": "sec-matrix-multiplication.html#def-matrix-product",
  "type": "Definition",
  "number": "4.13",
  "title": "Product of Two Matrices.",
  "body": " Product of Two Matrices   Let be an matrix and let be an matrix, whose columns are . The product of and , with the columns computed as in , is    "
},
{
  "id": "rem-product-size",
  "level": "2",
  "url": "sec-matrix-multiplication.html#rem-product-size",
  "type": "Remark",
  "number": "4.14",
  "title": "Question: What is the size of <span class=\"process-math\">\\(AB\\text{?}\\)<\/span>",
  "body": " Question: What is the size of ?  Each column of is an vector, so each product is an vector. There are such columns, so is an matrix.  In particular, the product is defined only when the number of columns of equals the number of rows of : The two inner dimensions must match, and the outer dimensions give the size of the product.  "
},
{
  "id": "eg-product-by-columns",
  "level": "2",
  "url": "sec-matrix-multiplication.html#eg-product-by-columns",
  "type": "Example",
  "number": "4.15",
  "title": "Computing a Product Column by Column.",
  "body": " Computing a Product Column by Column   Find the product of the matrices     Since is and is , the product is defined and has size . We compute for each of the three columns of :   Assembling these as the columns of the product gives    "
},
{
  "id": "thm-ij-entry-of-product",
  "level": "2",
  "url": "sec-matrix-multiplication.html#thm-ij-entry-of-product",
  "type": "Theorem",
  "number": "4.16",
  "title": "The <span class=\"process-math\">\\((i,j)\\)<\/span>-Entry of a Product.",
  "body": " The -Entry of a Product   Let be an matrix and be an matrix. Then the -entry of is given by    "
},
{
  "id": "eg-single-entry",
  "level": "2",
  "url": "sec-matrix-multiplication.html#eg-single-entry",
  "type": "Example",
  "number": "4.17",
  "title": "Computing a Single Entry.",
  "body": " Computing a Single Entry   Let Compute the entry without computing all of .    We pair row of against column of : This agrees with the -entry of the product computed in .   "
},
{
  "id": "eg-ab-exists-ba-does-not",
  "level": "2",
  "url": "sec-matrix-multiplication.html#eg-ab-exists-ba-does-not",
  "type": "Example",
  "number": "4.18",
  "title": "A Product That Exists in Only One Order.",
  "body": " A Product That Exists in Only One Order   Let   Does exist? If so, compute it.  Does exist? If so, compute it.       The product . The number of columns of is , which matches the number of rows of . So is defined and its size will be :    The product .  is not defined, since the number of columns in (namely ) is not the same as the number of rows in (namely ).   "
},
{
  "id": "eg-ab-not-ba",
  "level": "2",
  "url": "sec-matrix-multiplication.html#eg-ab-not-ba",
  "type": "Example",
  "number": "4.19",
  "title": "Matrix Multiplication Is Not Commutative.",
  "body": " Matrix Multiplication Is Not Commutative   Let and .  Does exist? If so, compute it.  Does exist? If so, compute it.      Both matrices are , so both products are defined and both are :   Note that and are both defined; however, . Matrix multiplication is not commutative.   "
},
{
  "id": "thm-matrix-product-properties",
  "level": "2",
  "url": "sec-matrix-multiplication.html#thm-matrix-product-properties",
  "type": "Theorem",
  "number": "4.20",
  "title": "Properties of Matrix Multiplication.",
  "body": " Properties of Matrix Multiplication   Let , , and be matrices of the appropriate sizes, and let be a scalar. Then the following properties hold.      (matrix multiplication distributes over matrix addition).     (matrix multiplication distributes over matrix addition).     (matrix multiplication is associative).    .      "
},
{
  "id": "def-commute",
  "level": "2",
  "url": "sec-matrix-multiplication.html#def-commute",
  "type": "Definition",
  "number": "4.21",
  "title": "Commuting Matrices.",
  "body": " Commuting Matrices   Two matrices and are said to commute if .   "
},
{
  "id": "eg-sum-commutes",
  "level": "2",
  "url": "sec-matrix-multiplication.html#eg-sum-commutes",
  "type": "Example",
  "number": "4.22",
  "title": "A Sum of Commuting Matrices.",
  "body": " A Sum of Commuting Matrices   Let , , and be matrices. Prove that if and commute with , then commutes with .    Suppose and . Then where properties (1) and (2) are those of . Hence and commute.   "
},
{
  "id": "sec-transpose",
  "level": "1",
  "url": "sec-transpose.html",
  "type": "Section",
  "number": "4.3",
  "title": "Matrix Transposition",
  "body": " Matrix Transposition   Transposing a matrix interchanges its rows and columns. This simple operation interacts with addition, scalar multiplication, and multiplication in ways that we will use repeatedly.    The Transpose   Transpose   If is an matrix, then its transpose , denoted , is the matrix whose th row is the th column of . That is, if , then i.e., the -entry of is the -entry of .     Transposing a Matrix   Find the transpose of .    If , then      Properties of the Transpose of a Matrix   Let and be matrices, be an matrix, and a scalar. Then     .    .    .    .        Transposing a Product Reverses the Order  Property (4) deserves attention: transposing a product reverses the order of the factors. Note also that the sizes work out — is and is , so is , which is exactly the size of .     Symmetric Matrices   Symmetric Matrix   A matrix is called symmetric if and only if .     A Symmetric Combination   Show that if and are symmetric, then is symmetric.    If and are symmetric, then and . Using ,   Since , we know that is symmetric by definition.     Question  Let and be symmetric matrices. Is symmetric?  Property (4) of gives so is symmetric exactly when  that is, exactly when and commute ( ). Since matrix multiplication is not commutative in general ( ), the product of two symmetric matrices need not be symmetric.     Solving Equations Involving the Transpose   Solving for an Unknown Matrix   Find the matrix if     Transpose both sides of the equation. By property (1) of , the left-hand side becomes the matrix itself: that is,   Now solve for :      "
},
{
  "id": "def-transpose",
  "level": "2",
  "url": "sec-transpose.html#def-transpose",
  "type": "Definition",
  "number": "4.23",
  "title": "Transpose.",
  "body": " Transpose   If is an matrix, then its transpose , denoted , is the matrix whose th row is the th column of . That is, if , then i.e., the -entry of is the -entry of .   "
},
{
  "id": "eg-transpose",
  "level": "2",
  "url": "sec-transpose.html#eg-transpose",
  "type": "Example",
  "number": "4.24",
  "title": "Transposing a Matrix.",
  "body": " Transposing a Matrix   Find the transpose of .    If , then    "
},
{
  "id": "thm-transpose-properties",
  "level": "2",
  "url": "sec-transpose.html#thm-transpose-properties",
  "type": "Theorem",
  "number": "4.25",
  "title": "Properties of the Transpose of a Matrix.",
  "body": " Properties of the Transpose of a Matrix   Let and be matrices, be an matrix, and a scalar. Then     .    .    .    .      "
},
{
  "id": "rem-transpose-reverses-order",
  "level": "2",
  "url": "sec-transpose.html#rem-transpose-reverses-order",
  "type": "Remark",
  "number": "4.26",
  "title": "Transposing a Product Reverses the Order.",
  "body": " Transposing a Product Reverses the Order  Property (4) deserves attention: transposing a product reverses the order of the factors. Note also that the sizes work out — is and is , so is , which is exactly the size of .  "
},
{
  "id": "def-symmetric",
  "level": "2",
  "url": "sec-transpose.html#def-symmetric",
  "type": "Definition",
  "number": "4.27",
  "title": "Symmetric Matrix.",
  "body": " Symmetric Matrix   A matrix is called symmetric if and only if .   "
},
{
  "id": "eg-symmetric-combination",
  "level": "2",
  "url": "sec-transpose.html#eg-symmetric-combination",
  "type": "Example",
  "number": "4.28",
  "title": "A Symmetric Combination.",
  "body": " A Symmetric Combination   Show that if and are symmetric, then is symmetric.    If and are symmetric, then and . Using ,   Since , we know that is symmetric by definition.   "
},
{
  "id": "rem-is-ab-symmetric",
  "level": "2",
  "url": "sec-transpose.html#rem-is-ab-symmetric",
  "type": "Remark",
  "number": "4.29",
  "title": "Question.",
  "body": " Question  Let and be symmetric matrices. Is symmetric?  Property (4) of gives so is symmetric exactly when  that is, exactly when and commute ( ). Since matrix multiplication is not commutative in general ( ), the product of two symmetric matrices need not be symmetric.  "
},
{
  "id": "eg-solve-for-a",
  "level": "2",
  "url": "sec-transpose.html#eg-solve-for-a",
  "type": "Example",
  "number": "4.30",
  "title": "Solving for an Unknown Matrix.",
  "body": " Solving for an Unknown Matrix   Find the matrix if     Transpose both sides of the equation. By property (1) of , the left-hand side becomes the matrix itself: that is,   Now solve for :    "
},
{
  "id": "sec-inverse",
  "level": "1",
  "url": "sec-inverse.html",
  "type": "Section",
  "number": "4.4",
  "title": "The Inverse of a Matrix",
  "body": " The Inverse of a Matrix   For a nonzero real number there is a reciprocal with . We now ask the analogous question for matrices: given a square matrix , is there a matrix that undoes it? Unlike the situation for real numbers, the answer can be no even when is not the zero matrix.    Definition and Uniqueness   Inverse of a Matrix   Let be an matrix. Then is an inverse of if and only if and .     Question: What does this imply about the size of ?  Let us assume is a matrix. Then for to be defined we have . Also, for to be defined we have , which means is an matrix.  So only square matrices can have inverses, and an inverse of an matrix is again .    Uniqueness of an Inverse   If is a square matrix and and are inverses of , then .    Since and are both inverses of , we have Therefore where the middle equality uses the associativity of matrix multiplication ( ).     Invertible Matrix   Let be a square matrix.      The inverse of , if it exists, is denoted by , and     If has an inverse, then we say that is invertible .        Why We Say the Inverse   is what entitles us to say the inverse rather than an inverse, and to give it the name .     The Inverse of a Matrix   The Inverse of a Matrix   Suppose and . Then     Finding amounts to solving the two systems and at once, so we write them as one augmented matrix   Every solution also satisfies the combinations and of these equations, which are the rows of   If , dividing each row by leaves only one candidate for the inverse, and multiplying out gives and . Hence .  If , the left half is zero. If both systems had solutions, the right half would have to be zero too, so . But then has no solution. So no inverse exists.     A Direct Check  The formula can also be checked directly: multiply by the matrix above, in both orders. Each product is .    A Matrix with No Inverse   Show that , where , does not have an inverse.    If exists, write . Then which cannot be , since the two rows of the product are identical while the rows of are not.  This is consistent with : here .      The Matrix Inversion Algorithm   Questions  Suppose that is any matrix.  How do we know whether or not exists?  If exists, how do we find it?    For both questions, we use the matrix inversion algorithm.    The Matrix Inversion Algorithm   Let be an matrix. To find , if it exists:     Take the matrix obtained by augmenting with the identity matrix, .    Perform elementary row operations to transform into a reduced row-echelon matrix ( ).     If the result has the form , then is invertible and . If the left half cannot be reduced to , then is not invertible.     The Algorithm on a Matrix   Let . Find .    Augment with and row reduce:   Therefore   Note that for a matrix we can instead use . Here , so in agreement with the algorithm.     Which Method to Use  Although the above formula for ( ) is much quicker for matrices, the general formula for matrices ( ) is less efficient and more complicated to use when compared to the matrix inversion algorithm.    Matrix Inverses   Let be an matrix. Then the following conditions are equivalent.    is invertible.  The reduced row-echelon form of is .    can be transformed into using the Matrix Inversion Algorithm ( ).        (1) (2). Assume that is invertible. If , then So the system has only the trivial solution, which means there are no free variables ( ). Hence every column of the reduced row-echelon matrix of has a leading one. Since this matrix is , it is .   (2) (3). Assume that the reduced row-echelon matrix of is . The elementary row operations that transform into transform into for some matrix . We show that and , and hence .  Writing the columns of as and the columns of as , the reduction is   Then, for each , the reduction is possible, which means has the solution , or . Hence   To show that , recall that every elementary row operation can be undone by an elementary row operation (see the proof of ). So elementary row operations also transform back into . If we exchange the two halves, the same operations give the reduction This is the reduction we started with, with the roles of and exchanged. Hence the argument above shows that , and therefore .   (3) (1). If (3) holds, then has an inverse, so is invertible.     Seeing Column by Column   Let . Run the Matrix Inversion Algorithm and verify directly that for each column.       So , with columns and . Checking directly, and therefore In this example happens to be its own inverse.     The Algorithm on a Matrix   Let . Find the inverse of , if it exists.    Augment with and row reduce:   Therefore       The Inverse and the Matrix Equation  If is invertible, the matrix equation can be solved in one stroke by multiplying both sides on the left by :    Solving a System Using the Inverse   Consider the system of linear equations and use the concept of the inverse of a matrix to solve the system.    We can write the matrix equation as follows:   We computed in , so That is, and is a unique solution for this system.   How do we know is a unique solution? Let us assume that there exists more than one solution. For example, if is another solution, then we can repeat the above process to show that . Also, since , we get , which means and are the same.      Inverses of Transposes and Products   Inverses of Transposes and Products      If is an invertible matrix, then .    If and are invertible matrices, then is invertible and .    If are invertible, then is invertible and         Build the three proofs. In each Parsons exercise, arrange the valid blocks into a proof of the corresponding part of , leaving one incorrect block unused. All matrices are . For parts (1) and (2), verify both products required by the definition of an inverse ( ), in the order specified. For part (3), use induction on the number of factors, starting at . Drag the blocks, or Tab into a puzzle and follow its keyboard instructions. Use the arrow keys and Space or Enter to select, move, and drop blocks. Select Check for feedback or Reset to start again.   Reconstruct the Inverse Proofs   Part (1): Inverse of a Transpose   Assume is invertible. Prove that by choosing a candidate , then checking before .     Let . Since is invertible, .    First, by the transpose rule for products, so .    For the other product, , so .    Thus is a two-sided inverse of , proving .    Instead take , because transposing a matrix does not change its inverse.     Use ( ) and . Transposing reverses the order of the factors. The matrix need not be symmetric.     Part (2): Inverse of a Product   Assume and are invertible. Prove that is invertible with . Choose a candidate , then check before .    Let .   First regroup as . This equals .    For the other side, regroup as . This equals .    Thus is a two-sided inverse of , so is invertible and .    Instead take ; invert each factor without changing the order.     Use associativity ( ) to put or next to each other. You may regroup factors, but you cannot assume matrix multiplication is commutative.     Part (3): Inverse of Several Factors   Let and suppose are invertible. Use part (2) and induction on to prove that their product is invertible, with inverse .     Base case : the matrix is invertible with inverse , as claimed.    Assume the result for . Let . Then is invertible with inverse .    Apply part (2) to and . The product is invertible with inverse .    In this inverse, substitute for . This gives the claimed reversed order for factors.    The induction step is complete. Hence the result holds for every integer .    Instead use as the inverse of ; the factor order stays the same.     Treat the first factors as a single matrix . Part (2) puts the inverse of the last factor on the left. Finish by replacing using the induction hypothesis.      Inverting a Product Reverses the Order  As with the transpose of a product ( ), taking inverses reverses the order of the factors. Associativity lets us regroup adjacent factors; it does not let us exchange their order.     The Inverse of a Transformation  A matrix acts on vectors through its matrix transformation ( ). When is invertible, what does do to vectors? To answer this we first need a name for applying one transformation after another.   Composition of Transformations   Let and be transformations. The composition of with is the transformation defined by In words: first apply , then apply to the result.    The transformation that changes nothing is the identity transformation of , which sends every to itself. It is the matrix transformation of the identity matrix, since .   Inverse of a Transformation   Let be a transformation. A transformation is an inverse of if, for every , that is, if and are both the identity transformation. In that case is called invertible , and is written .    Compare this with : the two equations and play the role of and . The first says that  undoes  , and the second that undoes . The next theorem shows that the resemblance is exact.   Composition and Inverses of Matrix Transformations      If is an matrix and is a matrix, then : composing matrix transformations corresponds to multiplying their matrices.    If is an invertible matrix, then is invertible and : the inverse matrix is the matrix of the inverse transformation.        (1) For every , where the third equality is the associativity of matrix multiplication ( ), with regarded as an matrix.   (2) By part (1), for every , So is an inverse of .     A Transformation and Its Inverse   Let and be defined, for , by      Compute and , and conclude that .    Follow the vector through and then through .    Do the same on the level of matrices: find the matrices of and of , and compute and .        (a) To apply after , substitute the two entries of for and in the formula for : In the other order, Both compositions return every vector to where it started, so by , is invertible and .   (b) First , then : The transformation moves the vector, and brings it back.   (c) Reading off the coefficients of and , and with Then So . This agrees with : here , so .  The two levels say the same thing. By , , which is the computation of part (a) written with matrices; and part (b) becomes In practice this is how an inverse transformation is found: write down the matrix of , compute , and read off .     "
},
{
  "id": "def-inverse",
  "level": "2",
  "url": "sec-inverse.html#def-inverse",
  "type": "Definition",
  "number": "4.31",
  "title": "Inverse of a Matrix.",
  "body": " Inverse of a Matrix   Let be an matrix. Then is an inverse of if and only if and .   "
},
{
  "id": "rem-inverse-size",
  "level": "2",
  "url": "sec-inverse.html#rem-inverse-size",
  "type": "Remark",
  "number": "4.32",
  "title": "Question: What does this imply about the size of <span class=\"process-math\">\\(B\\text{?}\\)<\/span>",
  "body": " Question: What does this imply about the size of ?  Let us assume is a matrix. Then for to be defined we have . Also, for to be defined we have , which means is an matrix.  So only square matrices can have inverses, and an inverse of an matrix is again .  "
},
{
  "id": "thm-inverse-unique",
  "level": "2",
  "url": "sec-inverse.html#thm-inverse-unique",
  "type": "Theorem",
  "number": "4.33",
  "title": "Uniqueness of an Inverse.",
  "body": " Uniqueness of an Inverse   If is a square matrix and and are inverses of , then .    Since and are both inverses of , we have Therefore where the middle equality uses the associativity of matrix multiplication ( ).   "
},
{
  "id": "def-invertible",
  "level": "2",
  "url": "sec-inverse.html#def-invertible",
  "type": "Definition",
  "number": "4.34",
  "title": "Invertible Matrix.",
  "body": " Invertible Matrix   Let be a square matrix.      The inverse of , if it exists, is denoted by , and     If has an inverse, then we say that is invertible .      "
},
{
  "id": "rem-the-inverse",
  "level": "2",
  "url": "sec-inverse.html#rem-the-inverse",
  "type": "Remark",
  "number": "4.35",
  "title": "Why We Say “the” Inverse.",
  "body": " Why We Say the Inverse   is what entitles us to say the inverse rather than an inverse, and to give it the name .  "
},
{
  "id": "thm-two-by-two-inverse",
  "level": "2",
  "url": "sec-inverse.html#thm-two-by-two-inverse",
  "type": "Theorem",
  "number": "4.36",
  "title": "The Inverse of a <span class=\"process-math\">\\(2 \\times 2\\)<\/span> Matrix.",
  "body": " The Inverse of a Matrix   Suppose and . Then     Finding amounts to solving the two systems and at once, so we write them as one augmented matrix   Every solution also satisfies the combinations and of these equations, which are the rows of   If , dividing each row by leaves only one candidate for the inverse, and multiplying out gives and . Hence .  If , the left half is zero. If both systems had solutions, the right half would have to be zero too, so . But then has no solution. So no inverse exists.   "
},
{
  "id": "rem-hw5",
  "level": "2",
  "url": "sec-inverse.html#rem-hw5",
  "type": "Remark",
  "number": "4.37",
  "title": "A Direct Check.",
  "body": " A Direct Check  The formula can also be checked directly: multiply by the matrix above, in both orders. Each product is .  "
},
{
  "id": "eg-no-inverse",
  "level": "2",
  "url": "sec-inverse.html#eg-no-inverse",
  "type": "Example",
  "number": "4.38",
  "title": "A Matrix with No Inverse.",
  "body": " A Matrix with No Inverse   Show that , where , does not have an inverse.    If exists, write . Then which cannot be , since the two rows of the product are identical while the rows of are not.  This is consistent with : here .   "
},
{
  "id": "rem-inverse-questions",
  "level": "2",
  "url": "sec-inverse.html#rem-inverse-questions",
  "type": "Remark",
  "number": "4.39",
  "title": "Questions.",
  "body": " Questions  Suppose that is any matrix.  How do we know whether or not exists?  If exists, how do we find it?    For both questions, we use the matrix inversion algorithm.  "
},
{
  "id": "alg-matrix-inversion",
  "level": "2",
  "url": "sec-inverse.html#alg-matrix-inversion",
  "type": "Algorithm",
  "number": "4.40",
  "title": "The Matrix Inversion Algorithm.",
  "body": " The Matrix Inversion Algorithm   Let be an matrix. To find , if it exists:     Take the matrix obtained by augmenting with the identity matrix, .    Perform elementary row operations to transform into a reduced row-echelon matrix ( ).     If the result has the form , then is invertible and . If the left half cannot be reduced to , then is not invertible.   "
},
{
  "id": "eg-inversion-algorithm-2x2",
  "level": "2",
  "url": "sec-inverse.html#eg-inversion-algorithm-2x2",
  "type": "Example",
  "number": "4.41",
  "title": "The Algorithm on a <span class=\"process-math\">\\(2 \\times 2\\)<\/span> Matrix.",
  "body": " The Algorithm on a Matrix   Let . Find .    Augment with and row reduce:   Therefore   Note that for a matrix we can instead use . Here , so in agreement with the algorithm.   "
},
{
  "id": "rem-which-method",
  "level": "2",
  "url": "sec-inverse.html#rem-which-method",
  "type": "Remark",
  "number": "4.42",
  "title": "Which Method to Use.",
  "body": " Which Method to Use  Although the above formula for ( ) is much quicker for matrices, the general formula for matrices ( ) is less efficient and more complicated to use when compared to the matrix inversion algorithm.  "
},
{
  "id": "thm-matrix-inverses-equivalences",
  "level": "2",
  "url": "sec-inverse.html#thm-matrix-inverses-equivalences",
  "type": "Theorem",
  "number": "4.43",
  "title": "Matrix Inverses.",
  "body": " Matrix Inverses   Let be an matrix. Then the following conditions are equivalent.    is invertible.  The reduced row-echelon form of is .    can be transformed into using the Matrix Inversion Algorithm ( ).        (1) (2). Assume that is invertible. If , then So the system has only the trivial solution, which means there are no free variables ( ). Hence every column of the reduced row-echelon matrix of has a leading one. Since this matrix is , it is .   (2) (3). Assume that the reduced row-echelon matrix of is . The elementary row operations that transform into transform into for some matrix . We show that and , and hence .  Writing the columns of as and the columns of as , the reduction is   Then, for each , the reduction is possible, which means has the solution , or . Hence   To show that , recall that every elementary row operation can be undone by an elementary row operation (see the proof of ). So elementary row operations also transform back into . If we exchange the two halves, the same operations give the reduction This is the reduction we started with, with the roles of and exchanged. Hence the argument above shows that , and therefore .   (3) (1). If (3) holds, then has an inverse, so is invertible.   "
},
{
  "id": "eg-ab-equals-i",
  "level": "2",
  "url": "sec-inverse.html#eg-ab-equals-i",
  "type": "Example",
  "number": "4.44",
  "title": "Seeing <span class=\"process-math\">\\(AB = I\\)<\/span> Column by Column.",
  "body": " Seeing Column by Column   Let . Run the Matrix Inversion Algorithm and verify directly that for each column.       So , with columns and . Checking directly, and therefore In this example happens to be its own inverse.   "
},
{
  "id": "eg-inversion-algorithm-3x3",
  "level": "2",
  "url": "sec-inverse.html#eg-inversion-algorithm-3x3",
  "type": "Example",
  "number": "4.45",
  "title": "The Algorithm on a <span class=\"process-math\">\\(3 \\times 3\\)<\/span> Matrix.",
  "body": " The Algorithm on a Matrix   Let . Find the inverse of , if it exists.    Augment with and row reduce:   Therefore    "
},
{
  "id": "eg-solve-with-inverse",
  "level": "2",
  "url": "sec-inverse.html#eg-solve-with-inverse",
  "type": "Example",
  "number": "4.46",
  "title": "Solving a System Using the Inverse.",
  "body": " Solving a System Using the Inverse   Consider the system of linear equations and use the concept of the inverse of a matrix to solve the system.    We can write the matrix equation as follows:   We computed in , so That is, and is a unique solution for this system.   How do we know is a unique solution? Let us assume that there exists more than one solution. For example, if is another solution, then we can repeat the above process to show that . Also, since , we get , which means and are the same.   "
},
{
  "id": "thm-inverses-transposes-products",
  "level": "2",
  "url": "sec-inverse.html#thm-inverses-transposes-products",
  "type": "Theorem",
  "number": "4.47",
  "title": "Inverses of Transposes and Products.",
  "body": " Inverses of Transposes and Products      If is an invertible matrix, then .    If and are invertible matrices, then is invertible and .    If are invertible, then is invertible and       "
},
{
  "id": "ex-inverse-transpose-parsons",
  "level": "2",
  "url": "sec-inverse.html#ex-inverse-transpose-parsons",
  "type": "Checkpoint",
  "number": "4.48",
  "title": "Part (1): Inverse of a Transpose.",
  "body": " Part (1): Inverse of a Transpose   Assume is invertible. Prove that by choosing a candidate , then checking before .     Let . Since is invertible, .    First, by the transpose rule for products, so .    For the other product, , so .    Thus is a two-sided inverse of , proving .    Instead take , because transposing a matrix does not change its inverse.     Use ( ) and . Transposing reverses the order of the factors. The matrix need not be symmetric.   "
},
{
  "id": "ex-inverse-product-parsons",
  "level": "2",
  "url": "sec-inverse.html#ex-inverse-product-parsons",
  "type": "Checkpoint",
  "number": "4.49",
  "title": "Part (2): Inverse of a Product.",
  "body": " Part (2): Inverse of a Product   Assume and are invertible. Prove that is invertible with . Choose a candidate , then check before .    Let .   First regroup as . This equals .    For the other side, regroup as . This equals .    Thus is a two-sided inverse of , so is invertible and .    Instead take ; invert each factor without changing the order.     Use associativity ( ) to put or next to each other. You may regroup factors, but you cannot assume matrix multiplication is commutative.   "
},
{
  "id": "ex-inverse-many-products-parsons",
  "level": "2",
  "url": "sec-inverse.html#ex-inverse-many-products-parsons",
  "type": "Checkpoint",
  "number": "4.50",
  "title": "Part (3): Inverse of Several Factors.",
  "body": " Part (3): Inverse of Several Factors   Let and suppose are invertible. Use part (2) and induction on to prove that their product is invertible, with inverse .     Base case : the matrix is invertible with inverse , as claimed.    Assume the result for . Let . Then is invertible with inverse .    Apply part (2) to and . The product is invertible with inverse .    In this inverse, substitute for . This gives the claimed reversed order for factors.    The induction step is complete. Hence the result holds for every integer .    Instead use as the inverse of ; the factor order stays the same.     Treat the first factors as a single matrix . Part (2) puts the inverse of the last factor on the left. Finish by replacing using the induction hypothesis.   "
},
{
  "id": "rem-prove-2-and-3",
  "level": "2",
  "url": "sec-inverse.html#rem-prove-2-and-3",
  "type": "Remark",
  "number": "4.51",
  "title": "Inverting a Product Reverses the Order.",
  "body": " Inverting a Product Reverses the Order  As with the transpose of a product ( ), taking inverses reverses the order of the factors. Associativity lets us regroup adjacent factors; it does not let us exchange their order.  "
},
{
  "id": "def-composition",
  "level": "2",
  "url": "sec-inverse.html#def-composition",
  "type": "Definition",
  "number": "4.52",
  "title": "Composition of Transformations.",
  "body": " Composition of Transformations   Let and be transformations. The composition of with is the transformation defined by In words: first apply , then apply to the result.   "
},
{
  "id": "p-identity-transformation",
  "level": "2",
  "url": "sec-inverse.html#p-identity-transformation",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "identity transformation "
},
{
  "id": "def-inverse-transformation",
  "level": "2",
  "url": "sec-inverse.html#def-inverse-transformation",
  "type": "Definition",
  "number": "4.53",
  "title": "Inverse of a Transformation.",
  "body": " Inverse of a Transformation   Let be a transformation. A transformation is an inverse of if, for every , that is, if and are both the identity transformation. In that case is called invertible , and is written .   "
},
{
  "id": "thm-inverse-of-matrix-transformation",
  "level": "2",
  "url": "sec-inverse.html#thm-inverse-of-matrix-transformation",
  "type": "Theorem",
  "number": "4.54",
  "title": "Composition and Inverses of Matrix Transformations.",
  "body": " Composition and Inverses of Matrix Transformations      If is an matrix and is a matrix, then : composing matrix transformations corresponds to multiplying their matrices.    If is an invertible matrix, then is invertible and : the inverse matrix is the matrix of the inverse transformation.        (1) For every , where the third equality is the associativity of matrix multiplication ( ), with regarded as an matrix.   (2) By part (1), for every , So is an inverse of .   "
},
{
  "id": "eg-inverse-transformation",
  "level": "2",
  "url": "sec-inverse.html#eg-inverse-transformation",
  "type": "Example",
  "number": "4.55",
  "title": "A Transformation and Its Inverse.",
  "body": " A Transformation and Its Inverse   Let and be defined, for , by      Compute and , and conclude that .    Follow the vector through and then through .    Do the same on the level of matrices: find the matrices of and of , and compute and .        (a) To apply after , substitute the two entries of for and in the formula for : In the other order, Both compositions return every vector to where it started, so by , is invertible and .   (b) First , then : The transformation moves the vector, and brings it back.   (c) Reading off the coefficients of and , and with Then So . This agrees with : here , so .  The two levels say the same thing. By , , which is the computation of part (a) written with matrices; and part (b) becomes In practice this is how an inverse transformation is found: write down the matrix of , compute , and read off .   "
},
{
  "id": "sec-elementary-matrices",
  "level": "1",
  "url": "sec-elementary-matrices.html",
  "type": "Section",
  "number": "4.5",
  "title": "Elementary Matrices",
  "body": " Elementary Matrices   Row reduction has so far been a procedure we carry out on a matrix. In this section we see that each elementary row operation can itself be encoded as a matrix, so that performing the operation becomes multiplication by that matrix. This turns the matrix inversion algorithm ( ) into a factorization.    Elementary Matrices and Row Operations   Elementary Matrix   An elementary matrix is a matrix obtained from an identity matrix by performing a single elementary row operation.     Reminder: Elementary Row Operations  These are the operations of , carried out on the rows of a matrix.  Interchange two rows.  Multiply a row by a nonzero number.  Add a (nonzero) multiple of one row to a different row.      Three Elementary Matrices   Each of the following is obtained from by a single elementary row operation: Which operation gives each of them?    The three operations are      The Effect of Left Multiplication   To examine the effect of left multiplication by an elementary matrix, compute , , and , where and , , and are the elementary matrices of .     which is with rows and interchanged.   which is with row multiplied by .   which is with times row added to row .     Left Multiplication by an Elementary Matrix  Left multiplication of a matrix by an elementary matrix induces the same row operation that was used to obtain that elementary matrix from the identity matrix.     Inverses of Elementary Matrices   Inverting an Elementary Matrix by Inspection   Without using the matrix inversion algorithm ( ), find the inverse of the elementary matrix    Hint. What row operation can be applied to to transform it to ?     was obtained from by the row operation . The row operation that undoes it is , so applying that inverse row operation to gives :      The Inverse of an Elementary Matrix  For finding the inverse of an elementary matrix , we can apply to the inverse of the row operation applied to to obtain . This will be more efficient than the matrix inversion algorithm.  In particular, every elementary matrix is invertible, and its inverse is again an elementary matrix.     A Matrix as a Product of Elementary Matrices   Factoring a Matrix into Elementary Matrices   Express as a product of elementary matrices and, if possible, find .    We need to keep track of the elementary row operations performed in the matrix inversion algorithm ( ). Each step below records the elementary matrix obtained by applying that step's row operation to .     The corresponding elementary matrices are    By , applying these five row operations in order is the same as multiplying on the left by , then , and so on. Since the reduction carried to , Multiplying both sides on the right by gives so agreeing with the right half of the reduced augmented matrix above.  Finally, taking inverses of both sides and using (3), that is, where each factor was obtained from the corresponding by .      An Application: Rotating a Picture Using Only Shears  The elementary matrices obtained by adding a multiple of one row to the other row are which come from by the row operations and . As transformations of the plane, both are shears . The matrix sends to : every point keeps its height, and each horizontal line slides sideways by an amount proportional to its height. This is the horizontal shear of . The matrix is the vertical shear of : each vertical line slides up or down by an amount proportional to its -coordinate.  A rotation does not look like sliding at all. Even so, the matrix of a rotation is a product of three shears, and so it is a product of three elementary matrices.   A Rotation as a Product of Three Shears   Let , and let be the matrix of the rotation ( ).     Row reduce to using only one kind of row operation: adding a multiple of one row to the other row. Use the result to write as a product of shears.    Write out the factorization for a quarter turn, , and check it by multiplying.        (a) We follow the method of . If , then and there is nothing to do. Otherwise . The usual first step would scale the first row to make its leading entry . Scaling is not allowed here, so we add times the second row to the first row instead, and choose so that the leading entry becomes : by a half-angle identity. With this , three row operations finish the reduction: The two new entries need a short computation. In the first step, the second entry of the first row is and in the second step, the last entry is , by the choice of .  The elementary matrices of the three steps are , and , and the reduction says that . Therefore where each inverse is found by inspection, as in . Written out, That is, with and . This also holds for , where .   (b) For we get and , so all the entries are integers: which is the matrix of the quarter turn in .    Each of the three factors is an elementary matrix: the outer two come from by the row operation , and the middle one by . No row interchange and no scaling of a row is needed. Since the factor on the right acts first, the factorization says: to rotate the plane through , shear horizontally, then vertically, then horizontally again. shows the three steps for , applied to a square picture centred at the origin. No single step looks like a rotation, but the third one completes it.   Rotating a picture through with three shears: with , then with , then again. The dashed square marks where the picture started.   Four panels: a square picture carrying a letter F, the same picture after a horizontal shear, after a further vertical shear, and after a second horizontal shear, where it has become the original picture rotated through 30 degrees.         (1)\\ \\text{the picture}       (2)\\ \\text{sheared horizontally}       (3)\\ \\text{then vertically}       (4)\\ \\text{then horizontally again}                                    The video in shows the same three shears in motion for . While each shear acts, arrows show how far the corners and the midpoints of the sides slide, and its factor appears in the product; the factors appear from right to left, because the factor on the right acts first.   A rotation through carried out as a horizontal shear, a vertical shear, and the same horizontal shear again.     Explore the three shears. In you choose the angle and apply the shears one after another, as slowly as you like. Before starting, predict after which shear the picture will look like a square again. Then try , the quarter turn of , and compare the three factors shown under the picture with part (b).   A rotation carried out as three shears. In the interactive figure one slider sets the angle , from to , and the other applies , then , then again; arrows show how the current shear moves the corners and the midpoints of the sides, and the readout gives the three factors and the matrix applied so far. The printed picture shows the first shear for , where : each horizontal line slides sideways by times its height.    This factorization has been used to rotate digital pictures since the 1980s. The method is due to Alan Paeth, A Fast Algorithm for General Raster Rotation , Proceedings of Graphics Interface '86 , pages 77 81. Why not rotate the pixels directly? A rotation sends the centre of a pixel to a point that usually lies between pixels. After rounding, some pixels of the new picture receive two pixels of the old one and others receive none, so the result has doubled pixels and holes. A shear avoids this. When each row is shifted by a whole number of pixels, every pixel lands on exactly one pixel, and nothing is lost or doubled; the price is that each step is then only approximately the shear in the formula. For the same reason the three steps can be undone exactly, by shifting back in the reverse order. Shifting a row is also a very cheap operation for a computer, which mattered on the machines of the time. Today graphics hardware usually rotates a picture directly and blends neighbouring pixels. A digital picture is a rectangular grid of pixels (see the section on digital images at the end of this chapter), and a shear is the simplest thing one can do to such a grid: a horizontal shear slides each row of pixels sideways, and a vertical shear slides each column up or down.  Two features of the factorization can be read off from this section. First, a shear carries a square to a parallelogram of the same area ( ), so the picture keeps its area at every step, not only at the end. Second, the rotation is undone by undoing the three shears in the reverse order. By (3) and , Replacing and by their negatives is the same as replacing by , so the right side is the factorization of : the rotation through is undone by the rotation through , as it should be.   "
},
{
  "id": "def-elementary-matrix",
  "level": "2",
  "url": "sec-elementary-matrices.html#def-elementary-matrix",
  "type": "Definition",
  "number": "4.56",
  "title": "Elementary Matrix.",
  "body": " Elementary Matrix   An elementary matrix is a matrix obtained from an identity matrix by performing a single elementary row operation.   "
},
{
  "id": "rem-eros",
  "level": "2",
  "url": "sec-elementary-matrices.html#rem-eros",
  "type": "Remark",
  "number": "4.57",
  "title": "Reminder: Elementary Row Operations.",
  "body": " Reminder: Elementary Row Operations  These are the operations of , carried out on the rows of a matrix.  Interchange two rows.  Multiply a row by a nonzero number.  Add a (nonzero) multiple of one row to a different row.    "
},
{
  "id": "eg-elementary-matrices",
  "level": "2",
  "url": "sec-elementary-matrices.html#eg-elementary-matrices",
  "type": "Example",
  "number": "4.58",
  "title": "Three Elementary Matrices.",
  "body": " Three Elementary Matrices   Each of the following is obtained from by a single elementary row operation: Which operation gives each of them?    The three operations are    "
},
{
  "id": "eg-left-multiplication",
  "level": "2",
  "url": "sec-elementary-matrices.html#eg-left-multiplication",
  "type": "Example",
  "number": "4.59",
  "title": "The Effect of Left Multiplication.",
  "body": " The Effect of Left Multiplication   To examine the effect of left multiplication by an elementary matrix, compute , , and , where and , , and are the elementary matrices of .     which is with rows and interchanged.   which is with row multiplied by .   which is with times row added to row .   "
},
{
  "id": "obs-left-multiplication",
  "level": "2",
  "url": "sec-elementary-matrices.html#obs-left-multiplication",
  "type": "Observation",
  "number": "4.60",
  "title": "Left Multiplication by an Elementary Matrix.",
  "body": " Left Multiplication by an Elementary Matrix  Left multiplication of a matrix by an elementary matrix induces the same row operation that was used to obtain that elementary matrix from the identity matrix.  "
},
{
  "id": "eg-inverse-of-elementary",
  "level": "2",
  "url": "sec-elementary-matrices.html#eg-inverse-of-elementary",
  "type": "Example",
  "number": "4.61",
  "title": "Inverting an Elementary Matrix by Inspection.",
  "body": " Inverting an Elementary Matrix by Inspection   Without using the matrix inversion algorithm ( ), find the inverse of the elementary matrix    Hint. What row operation can be applied to to transform it to ?     was obtained from by the row operation . The row operation that undoes it is , so applying that inverse row operation to gives :    "
},
{
  "id": "obs-inverse-elementary",
  "level": "2",
  "url": "sec-elementary-matrices.html#obs-inverse-elementary",
  "type": "Observation",
  "number": "4.62",
  "title": "The Inverse of an Elementary Matrix.",
  "body": " The Inverse of an Elementary Matrix  For finding the inverse of an elementary matrix , we can apply to the inverse of the row operation applied to to obtain . This will be more efficient than the matrix inversion algorithm.  In particular, every elementary matrix is invertible, and its inverse is again an elementary matrix.  "
},
{
  "id": "eg-product-of-elementary",
  "level": "2",
  "url": "sec-elementary-matrices.html#eg-product-of-elementary",
  "type": "Example",
  "number": "4.63",
  "title": "Factoring a Matrix into Elementary Matrices.",
  "body": " Factoring a Matrix into Elementary Matrices   Express as a product of elementary matrices and, if possible, find .    We need to keep track of the elementary row operations performed in the matrix inversion algorithm ( ). Each step below records the elementary matrix obtained by applying that step's row operation to .     The corresponding elementary matrices are    By , applying these five row operations in order is the same as multiplying on the left by , then , and so on. Since the reduction carried to , Multiplying both sides on the right by gives so agreeing with the right half of the reduced augmented matrix above.  Finally, taking inverses of both sides and using (3), that is, where each factor was obtained from the corresponding by .   "
},
{
  "id": "p-shear-matrices",
  "level": "2",
  "url": "sec-elementary-matrices.html#p-shear-matrices",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "shears "
},
{
  "id": "eg-rotation-three-shears",
  "level": "2",
  "url": "sec-elementary-matrices.html#eg-rotation-three-shears",
  "type": "Example",
  "number": "4.64",
  "title": "A Rotation as a Product of Three Shears.",
  "body": " A Rotation as a Product of Three Shears   Let , and let be the matrix of the rotation ( ).     Row reduce to using only one kind of row operation: adding a multiple of one row to the other row. Use the result to write as a product of shears.    Write out the factorization for a quarter turn, , and check it by multiplying.        (a) We follow the method of . If , then and there is nothing to do. Otherwise . The usual first step would scale the first row to make its leading entry . Scaling is not allowed here, so we add times the second row to the first row instead, and choose so that the leading entry becomes : by a half-angle identity. With this , three row operations finish the reduction: The two new entries need a short computation. In the first step, the second entry of the first row is and in the second step, the last entry is , by the choice of .  The elementary matrices of the three steps are , and , and the reduction says that . Therefore where each inverse is found by inspection, as in . Written out, That is, with and . This also holds for , where .   (b) For we get and , so all the entries are integers: which is the matrix of the quarter turn in .   "
},
{
  "id": "fig-rotation-three-shears",
  "level": "2",
  "url": "sec-elementary-matrices.html#fig-rotation-three-shears",
  "type": "Figure",
  "number": "4.65",
  "title": "",
  "body": " Rotating a picture through with three shears: with , then with , then again. The dashed square marks where the picture started.   Four panels: a square picture carrying a letter F, the same picture after a horizontal shear, after a further vertical shear, and after a second horizontal shear, where it has become the original picture rotated through 30 degrees.         (1)\\ \\text{the picture}       (2)\\ \\text{sheared horizontally}       (3)\\ \\text{then vertically}       (4)\\ \\text{then horizontally again}                                   "
},
{
  "id": "fig-rotation-by-shears-video",
  "level": "2",
  "url": "sec-elementary-matrices.html#fig-rotation-by-shears-video",
  "type": "Figure",
  "number": "4.66",
  "title": "",
  "body": " A rotation through carried out as a horizontal shear, a vertical shear, and the same horizontal shear again.   "
},
{
  "id": "fig-shear-rotation-interactive",
  "level": "2",
  "url": "sec-elementary-matrices.html#fig-shear-rotation-interactive",
  "type": "Figure",
  "number": "4.67",
  "title": "",
  "body": " A rotation carried out as three shears. In the interactive figure one slider sets the angle , from to , and the other applies , then , then again; arrows show how the current shear moves the corners and the midpoints of the sides, and the readout gives the three factors and the matrix applied so far. The printed picture shows the first shear for , where : each horizontal line slides sideways by times its height.   "
},
{
  "id": "sec-invertible-matrix-theorem",
  "level": "1",
  "url": "sec-invertible-matrix-theorem.html",
  "type": "Section",
  "number": "4.6",
  "title": "The Invertible Matrix Theorem",
  "body": " The Invertible Matrix Theorem   We already discussed , and in what follows we will be building on it. The result below gathers together, in a single list, every characterization of invertibility we have met so far: in terms of row reduction, pivots, linear independence, spanning, solvability of , one-sided inverses, and the transpose.  Throughout this section, denotes the linear transformation associated with the matrix .    Statement of the Theorem   The Invertible Matrix Theorem   Let be an matrix, and let , be vectors. The following conditions are equivalent.    is invertible.    has only the trivial solution, . (Equivalently, is one-to-one, by .)     can be transformed to by elementary row operations.     has pivot positions ( ).   The columns of are linearly independent.   The columns of span . (Equivalently, is onto, by .)    The system has a unique solution for any choice of .    There exists an matrix with the property that .    There exists an matrix with the property that .   is invertible.       One-Sided Inverses  Conditions (8) and (9) are worth pausing over. They say that for square matrices, a one-sided inverse is automatically a two-sided inverse.    True or False? One-to-One and Onto   Conditions (2) and (6) of describe the transformation . Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     Let be an matrix. If is one-to-one, then is onto.    True. If is one-to-one, then condition (2) holds, so is invertible. Then condition (6) holds as well: the columns of span , which says that is onto. The same argument runs from (6) back to (2). For a square matrix, is one-to-one exactly when it is onto ( ), and exactly when is invertible.      Let be an matrix. If is onto, then is one-to-one.    False. The theorem is about square matrices only. For the transformation from to is onto, because has a pivot position in every row. It is not one-to-one, because Onto requires a pivot position in every row, and one-to-one requires a pivot position in every column. Both can hold only when ( and ), and then is invertible.       Proof of the Equivalences   (1) (2). We already discussed ( ) that if (1) holds, then the reduced row-echelon matrix of will be , which means implies , which is (2). Conversely, if (2) holds, then the system has no free variables, so after row reduction there is a leading one in every row. Since the matrix is , its reduced row-echelon matrix is therefore , and hence is invertible.   (1) (3). We already discussed this equivalence in .   (1) (4). We have also already discussed this equivalence ( ). Note that the reduced row-echelon matrix being is the same as having pivot positions.   (2) (5). We proved earlier ( ) that the columns of are linearly independent if and only if implies .   (3) (6). If can be transformed to , then is a consistent system of linear equations for all ( ), and hence the columns of span ; i.e., for all in we can find a linear combination Conversely, if the columns of span , then is a consistent system for all , and the last row of the row-echelon matrix cannot be all zeros. This means there are leading ones, and hence the reduced row-echelon matrix is .   (3) (7). If can be reduced to , then we know that the solution to exists uniquely for all ( ). Conversely, if has a unique solution for any , then the reduced row-echelon matrix cannot have a row of zeros, which means is the reduced row-echelon matrix.   (1) (10). If is invertible, then so is invertible and , which is part (1) of .  Conversely, if is invertible, then transposing each of and gives so and is invertible.   Build the two proofs. In each Parsons exercise, arrange the valid blocks into a proof, leaving one incorrect block unused. Begin with the forward implication from (1), then prove the converse using the earlier equivalences. Throughout, , , and are matrices and vectors are columns in . Compare the constructions: a right inverse supplies a preimage, while a left inverse lets us recover equal inputs from equal outputs. Drag blocks into the proof area, or Tab into a puzzle and follow its keyboard instructions. Use the arrow keys and Space or Enter to select, move, and drop blocks. Use Check for feedback and Reset to start again.   Reconstruct the One-Sided Inverse Proofs   : A Right Inverse   Prove that is invertible if and only if for some . For the converse, show that is onto.    Assume is invertible. Take .  Then . This proves .  Conversely, suppose for some .  Let be arbitrary and set .  By associativity, .   Thus is onto. By , is invertible, proving .    Instead set ; multiplying in either order gives the same column vector.     To prove onto, start with an arbitrary output and construct an input using . Check the matrix dimensions: is a column vector. Do not assume that exists in the converse.     : A Left Inverse   Prove that is invertible if and only if for some . For the converse, show that is one-to-one.    Assume is invertible. Take .  Then . This proves .  Conversely, suppose for some .  Take with .  Multiply on the left by : .  Since , this gives .   Thus is one-to-one. By , is invertible, proving .    Cancel directly, since every square matrix can be canceled.     In the converse, justify cancellation by multiplying on the left by and using . Being square alone does not justify canceling .       Using the Theorem   The theorem, geometrically, for the invertible matrix . Drag anywhere: the system always has a solution (the columns span , olive green), and the solution set (deep wine) is always a single point (the columns are independent). Every statement of the theorem is a different way of saying what you see here.     Detecting Non-Invertibility from the Columns   Is the following matrix invertible?     Label the columns . Since we know that the columns are not linearly independent, and hence the matrix is not invertible by condition (5) of .     True or False?   Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     Invertible linear transformations map the zero vector to itself.    True. In fact, every linear transformation satisfies ( ); invertibility is not needed for this property. For a matrix transformation, . Condition (2) of says more: when is invertible, the zero vector is the only input mapped to zero.      Non-invertible matrices cannot be written as a product of elementary matrices.    True. Every elementary matrix is invertible ( ), so a product is invertible ( ), with Thus a non-invertible matrix cannot be such a product.      An Inverse from a Polynomial Identity   Suppose is a square matrix which satisfies the following: Find , if possible.    Divide the identity by and isolate :   Factoring out on the left gives so by condition (8) of , is invertible and     The theorem also supplies the half of the proof of that we postponed, the existence of the interpolating polynomial. The system for its coefficients has equations in unknowns, and we showed that a solution is unique whenever one exists. When every , uniqueness leaves only the trivial solution, so (2) (7) gives existence.   "
},
{
  "id": "thm-invertible-matrix-theorem",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#thm-invertible-matrix-theorem",
  "type": "Theorem",
  "number": "4.68",
  "title": "The Invertible Matrix Theorem.",
  "body": " The Invertible Matrix Theorem   Let be an matrix, and let , be vectors. The following conditions are equivalent.    is invertible.    has only the trivial solution, . (Equivalently, is one-to-one, by .)     can be transformed to by elementary row operations.     has pivot positions ( ).   The columns of are linearly independent.   The columns of span . (Equivalently, is onto, by .)    The system has a unique solution for any choice of .    There exists an matrix with the property that .    There exists an matrix with the property that .   is invertible.     "
},
{
  "id": "rem-imt-one-sided",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#rem-imt-one-sided",
  "type": "Remark",
  "number": "4.69",
  "title": "One-Sided Inverses.",
  "body": " One-Sided Inverses  Conditions (8) and (9) are worth pausing over. They say that for square matrices, a one-sided inverse is automatically a two-sided inverse.  "
},
{
  "id": "eg-imt-one-to-one-onto",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#eg-imt-one-to-one-onto",
  "type": "Example",
  "number": "4.70",
  "title": "True or False? One-to-One and Onto.",
  "body": " True or False? One-to-One and Onto   Conditions (2) and (6) of describe the transformation . Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     Let be an matrix. If is one-to-one, then is onto.    True. If is one-to-one, then condition (2) holds, so is invertible. Then condition (6) holds as well: the columns of span , which says that is onto. The same argument runs from (6) back to (2). For a square matrix, is one-to-one exactly when it is onto ( ), and exactly when is invertible.      Let be an matrix. If is onto, then is one-to-one.    False. The theorem is about square matrices only. For the transformation from to is onto, because has a pivot position in every row. It is not one-to-one, because Onto requires a pivot position in every row, and one-to-one requires a pivot position in every column. Both can hold only when ( and ), and then is invertible.    "
},
{
  "id": "subsec-imt-proof-2",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#subsec-imt-proof-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "(1) (2). "
},
{
  "id": "subsec-imt-proof-3",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#subsec-imt-proof-3",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "(1) (3). "
},
{
  "id": "subsec-imt-proof-4",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#subsec-imt-proof-4",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "(1) (4). "
},
{
  "id": "subsec-imt-proof-5",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#subsec-imt-proof-5",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "(2) (5). "
},
{
  "id": "subsec-imt-proof-6",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#subsec-imt-proof-6",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "(3) (6). "
},
{
  "id": "subsec-imt-proof-7",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#subsec-imt-proof-7",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "(3) (7). "
},
{
  "id": "subsec-imt-proof-8",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#subsec-imt-proof-8",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "(1) (10). "
},
{
  "id": "ex-imt-1-8-parsons",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#ex-imt-1-8-parsons",
  "type": "Checkpoint",
  "number": "4.71",
  "title": "<span class=\"process-math\">\\((1)\\Longleftrightarrow(8)\\text{:}\\)<\/span> A Right Inverse.",
  "body": " : A Right Inverse   Prove that is invertible if and only if for some . For the converse, show that is onto.    Assume is invertible. Take .  Then . This proves .  Conversely, suppose for some .  Let be arbitrary and set .  By associativity, .   Thus is onto. By , is invertible, proving .    Instead set ; multiplying in either order gives the same column vector.     To prove onto, start with an arbitrary output and construct an input using . Check the matrix dimensions: is a column vector. Do not assume that exists in the converse.   "
},
{
  "id": "ex-imt-1-9-parsons",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#ex-imt-1-9-parsons",
  "type": "Checkpoint",
  "number": "4.72",
  "title": "<span class=\"process-math\">\\((1)\\Longleftrightarrow(9)\\text{:}\\)<\/span> A Left Inverse.",
  "body": " : A Left Inverse   Prove that is invertible if and only if for some . For the converse, show that is one-to-one.    Assume is invertible. Take .  Then . This proves .  Conversely, suppose for some .  Take with .  Multiply on the left by : .  Since , this gives .   Thus is one-to-one. By , is invertible, proving .    Cancel directly, since every square matrix can be canceled.     In the converse, justify cancellation by multiplying on the left by and using . Being square alone does not justify canceling .   "
},
{
  "id": "fig-imt-interactive",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#fig-imt-interactive",
  "type": "Figure",
  "number": "4.73",
  "title": "",
  "body": " The theorem, geometrically, for the invertible matrix . Drag anywhere: the system always has a solution (the columns span , olive green), and the solution set (deep wine) is always a single point (the columns are independent). Every statement of the theorem is a different way of saying what you see here.   "
},
{
  "id": "eg-not-invertible-by-columns",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#eg-not-invertible-by-columns",
  "type": "Example",
  "number": "4.74",
  "title": "Detecting Non-Invertibility from the Columns.",
  "body": " Detecting Non-Invertibility from the Columns   Is the following matrix invertible?     Label the columns . Since we know that the columns are not linearly independent, and hence the matrix is not invertible by condition (5) of .   "
},
{
  "id": "eg-true-false",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#eg-true-false",
  "type": "Example",
  "number": "4.75",
  "title": "True or False?",
  "body": " True or False?   Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     Invertible linear transformations map the zero vector to itself.    True. In fact, every linear transformation satisfies ( ); invertibility is not needed for this property. For a matrix transformation, . Condition (2) of says more: when is invertible, the zero vector is the only input mapped to zero.      Non-invertible matrices cannot be written as a product of elementary matrices.    True. Every elementary matrix is invertible ( ), so a product is invertible ( ), with Thus a non-invertible matrix cannot be such a product.    "
},
{
  "id": "eg-inverse-from-polynomial",
  "level": "2",
  "url": "sec-invertible-matrix-theorem.html#eg-inverse-from-polynomial",
  "type": "Example",
  "number": "4.76",
  "title": "An Inverse from a Polynomial Identity.",
  "body": " An Inverse from a Polynomial Identity   Suppose is a square matrix which satisfies the following: Find , if possible.    Divide the identity by and isolate :   Factoring out on the left gives so by condition (8) of , is invertible and    "
},
{
  "id": "sec-images-as-matrices",
  "level": "1",
  "url": "sec-images-as-matrices.html",
  "type": "Section",
  "number": "4.7",
  "title": "Digital Images as Matrices",
  "body": " Digital Images as Matrices   Every operation in this chapter was introduced through its arithmetic. In this section we look at the same operations through a different window: a digital photograph is a matrix, so each operation we have defined does something visible to a picture. Scaling a matrix changes the brightness, transposing it reflects the picture across a diagonal, multiplying by a suitable matrix flips or crops it, and multiplying by an inverse undoes a scramble. Nothing new is introduced here; the point is that the arithmetic already developed has content you can see.  Interactive Sage cells are scattered throughout. Press Evaluate to run one in your browser, or copy the code into the Sage cell server . The cells on this page share their variables, but they must be evaluated in order, so run each one as you reach it.    A Photograph Is a Matrix  A digital image is a rectangular grid of pixels . A colour image records three numbers at each pixel the intensities of red, green, and blue so an image that is pixels tall and pixels wide is stored as three matrices , , and . Each entry is an integer between and , where means none of that colour and means as much as the display can produce.  To convert the image to grayscale we must replace the three numbers at each pixel by a single number recording how bright that pixel is. The standard choice is the weighted average with the resulting entries rounded to integers. Read that formula again with the chapter in mind: it is a linear combination of three matrices, built from exactly the scalar multiplication and addition of and . The weights are unequal because the human eye is far more sensitive to green light than to blue, so an unweighted average would render greens too dark and blues too light.   A colour image (a) and its grayscale version (b), obtained by forming the linear combination of the three colour matrices. From here on we work with the single matrix in (b).    The colour image, stored as three matrices.   An illustration of a cat sitting inside a wooden box labelled Schrodinger's Cat, beside a mechanism connected to a container marked with a skull and crossbones     The grayscale image, stored as the single matrix .   The same illustration in shades of gray      The grayscale image in is pixels tall and pixels wide, so is a matrix with entries far too large to print. But nothing stops us from looking at a piece of it. A submatrix of , obtained by keeping some of its rows and some of its columns, is exactly a rectangular patch of the picture. The patch around the cat's left eye rows through and columns through  is an submatrix, which is still numbers. So we shrink it: cut the patch into blocks of pixels and replace each block by the average of its entries. Averaging blocks like this is how an image is reduced to a lower resolution, and it leaves the matrix shown magnified in . Each entry is now one square of the picture: the small numbers are the dark squares and the large ones are the light squares. The in row is the darkest part of the pupil, and the in the row below it is the brightest.   The matrix , drawn as an image and magnified so that the individual squares are visible. Every square is one entry of , and every entry is the average of a block of pixels from around the cat's left eye; would be black and would be white.   A coarse grid of gray squares, each square one entry of the matrix D    Let us confirm in Sage that these numbers really do produce that picture. The command matrix_plot draws one square per entry, and the option cmap='gray' asks for the shading we have just described. The option vmin=0, vmax=255 pins the ends of the scale to black and white, so that a given number always produces the same shade.   Change one entry to 0 and evaluate the cell again: a single square turns black. The matrix and the picture are the same object.    Scalar Multiplication and Addition: Brightness and Negatives  Multiplying by a scalar raises every intensity by the same factor and so brightens the picture, while darkens it. There is a wrinkle: an intensity above is not a colour any display can show, so after computing the values above must be replaced by . That last step is not a matrix operation, and it destroys information several distinct bright values collapse to the same white, which is why an overexposed photograph cannot be repaired by darkening it.  Addition is just as visible. Let be the matrix all of whose entries are , so that is a completely white image. Then replaces each intensity by , turning black into white and white into black. This is the photographic negative , and it needs no clipping: if then automatically.   Scalar multiplication and addition applied to . In (a) every entry is multiplied by and anything exceeding is clipped; in (b) every entry is replaced by .    Brightened: , clipped at .   The grayscale illustration, noticeably lighter, with the brightest areas washed out to white     The negative: .   The grayscale illustration with light and dark reversed, like a photographic negative      Both operations are worth trying on the submatrix . In Sage, D.nrows() and D.ncols() report the dimensions of , and ones_matrix builds the matrix of that same size.   Applying the operation twice returns the original, since . Replace N by 255*J - N in the cell above and evaluate again to watch the second negative undo the first.    Transposition: Reflecting Across the Diagonal  Transposition ( ) interchanges the roles of the row index and the column index, so the pixel in row and column of is the pixel in row and column of . Geometrically, the picture is reflected across the main diagonal, the line running from the upper-left corner to the lower-right corner. Note also that a tall image becomes a wide one.   The transpose : the picture reflected across the diagonal running from its upper-left to its lower-right corner. The image is now as wide as the original was tall.   The grayscale illustration reflected across its main diagonal, so that it lies on its side and appears mirrored    A reflection is not a rotation, and it is easy to conflate the two. Turning the page to look at sideways does not recover the original picture: the reflected image is also mirrored. We will see in that a genuine rotation requires a transposition and a flip.     Matrix Multiplication: Flips and Crops  Multiplication is the operation whose visual meaning is least obvious, so we build it up from the identity matrix. Since and , multiplying by an identity matrix leaves the picture alone. Now permute the columns of the identity: let be the matrix obtained from by writing its columns in the reverse order, Multiplying on the right by reverses the order of the columns of , and multiplying on the left by reverses the order of its rows. In pictures, is the mirror image of and is turned upside down.   Noncommutativity Made Visible  Here is made visible: the products and are genuinely different pictures, one flipped top to bottom and the other left to right. Multiplication does not commute, and which side you multiply on decides what happens.   With both flips available we can say precisely what a rotation is. Reflecting across the diagonal and then reversing the order of the columns gives which is rotated a quarter turn clockwise. So a rotation is a transposition followed by a flip, exactly as promised after .   Two products of with a reversal matrix. Multiplying on the right reverses the columns; multiplying on the left reverses the rows.    Mirrored: .   The grayscale illustration mirrored left to right, with the cat now facing the other way     Upside down: .   The grayscale illustration turned upside down      Cropping is the same idea with a non-square factor. Delete rows from to leave a matrix , keeping only the rows of the identity that correspond to the rows of the picture you want; then is the matrix consisting of just those rows. Doing the same on the right selects columns, so a rectangular crop is a product . This is how the patch around the eye in is cut out of : by multiplication alone, with no need to speak of indices at all.  The reversal matrix has a exactly where , which is what the rule below builds. (Sage indexes rows and columns from zero.) Evaluate the cell and compare the four pictures: the original, the two flips, and the quarter turn.   One more check is worth making. Reversing the columns twice should return the original picture, which says that . Sage agrees:     Inverses: Scrambling a Picture and Putting It Back  The reversal matrix is one example of a permutation matrix : a matrix obtained from an identity matrix by rearranging its rows. Every such matrix is a product of row-swap elementary matrices ( ), and so is invertible ( ). If is an permutation matrix, then is the picture with its rows of pixels shuffled into a new order unrecognizable, if the shuffle is thorough.  Because is invertible, no information has been lost. By condition (7) of , each column of the scrambled picture came from exactly one column of the original, so the original can be recovered as Better still, a permutation matrix satisfies , so the inverse costs nothing to write down: it is the transpose. Shuffling the rows and unshuffling them are the same operation performed with and with .   A permutation matrix shuffles the rows of pixels into an unrecognizable image (a). Since , multiplying by restores the original exactly (b).    Scrambled: .   Horizontal bands of gray in no discernible order, the rows of the illustration shuffled     Restored: .   The original grayscale illustration, recovered exactly      In the cell below, Permutations(m).random_element() picks a shuffle of the rows at random and .to_matrix() turns it into the corresponding permutation matrix. The last line checks that the transpose really is the inverse.   Both printed values should be True , and the third picture should be identical to the first. Run the cell a few times: the middle picture changes with every new random , and the third never does.   Is This Encryption?  It is tempting to call this encryption, and in a very weak sense it is: is the key, is the ciphertext, and is the decryption key. But no pixel has been changed, only moved, so the shuffled image has exactly the same collection of rows as the original and is easily unscrambled by anyone willing to match up the edges. The mathematics that matters here is not the secrecy: it is that an invertible matrix loses nothing, and a non-invertible one does. Multiplying by a matrix that is not invertible averaging neighbouring rows, say, or discarding every second one also produces a new picture, but there is then no matrix that undoes it.    "
},
{
  "id": "sec-images-as-matrices-2-2",
  "level": "2",
  "url": "sec-images-as-matrices.html#sec-images-as-matrices-2-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Sage cells Evaluate "
},
{
  "id": "p-image-pixels",
  "level": "2",
  "url": "sec-images-as-matrices.html#p-image-pixels",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "pixels "
},
{
  "id": "fig-sca-gray",
  "level": "2",
  "url": "sec-images-as-matrices.html#fig-sca-gray",
  "type": "Figure",
  "number": "4.77",
  "title": "",
  "body": " A colour image (a) and its grayscale version (b), obtained by forming the linear combination of the three colour matrices. From here on we work with the single matrix in (b).    The colour image, stored as three matrices.   An illustration of a cat sitting inside a wooden box labelled Schrodinger's Cat, beside a mechanism connected to a container marked with a skull and crossbones     The grayscale image, stored as the single matrix .   The same illustration in shades of gray     "
},
{
  "id": "subsec-images-grayscale-5",
  "level": "2",
  "url": "sec-images-as-matrices.html#subsec-images-grayscale-5",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "submatrix "
},
{
  "id": "fig-sca-detail",
  "level": "2",
  "url": "sec-images-as-matrices.html#fig-sca-detail",
  "type": "Figure",
  "number": "4.78",
  "title": "",
  "body": " The matrix , drawn as an image and magnified so that the individual squares are visible. Every square is one entry of , and every entry is the average of a block of pixels from around the cat's left eye; would be black and would be white.   A coarse grid of gray squares, each square one entry of the matrix D   "
},
{
  "id": "p-image-negative",
  "level": "2",
  "url": "sec-images-as-matrices.html#p-image-negative",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "negative "
},
{
  "id": "fig-sca-negative",
  "level": "2",
  "url": "sec-images-as-matrices.html#fig-sca-negative",
  "type": "Figure",
  "number": "4.79",
  "title": "",
  "body": " Scalar multiplication and addition applied to . In (a) every entry is multiplied by and anything exceeding is clipped; in (b) every entry is replaced by .    Brightened: , clipped at .   The grayscale illustration, noticeably lighter, with the brightest areas washed out to white     The negative: .   The grayscale illustration with light and dark reversed, like a photographic negative     "
},
{
  "id": "fig-sca-transpose",
  "level": "2",
  "url": "sec-images-as-matrices.html#fig-sca-transpose",
  "type": "Figure",
  "number": "4.80",
  "title": "",
  "body": " The transpose : the picture reflected across the diagonal running from its upper-left to its lower-right corner. The image is now as wide as the original was tall.   The grayscale illustration reflected across its main diagonal, so that it lies on its side and appears mirrored   "
},
{
  "id": "rem-images-noncommutative",
  "level": "2",
  "url": "sec-images-as-matrices.html#rem-images-noncommutative",
  "type": "Remark",
  "number": "4.81",
  "title": "Noncommutativity Made Visible.",
  "body": " Noncommutativity Made Visible  Here is made visible: the products and are genuinely different pictures, one flipped top to bottom and the other left to right. Multiplication does not commute, and which side you multiply on decides what happens.  "
},
{
  "id": "fig-sca-flips",
  "level": "2",
  "url": "sec-images-as-matrices.html#fig-sca-flips",
  "type": "Figure",
  "number": "4.82",
  "title": "",
  "body": " Two products of with a reversal matrix. Multiplying on the right reverses the columns; multiplying on the left reverses the rows.    Mirrored: .   The grayscale illustration mirrored left to right, with the cat now facing the other way     Upside down: .   The grayscale illustration turned upside down     "
},
{
  "id": "p-permutation-matrix",
  "level": "2",
  "url": "sec-images-as-matrices.html#p-permutation-matrix",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "permutation matrix "
},
{
  "id": "fig-sca-scramble",
  "level": "2",
  "url": "sec-images-as-matrices.html#fig-sca-scramble",
  "type": "Figure",
  "number": "4.83",
  "title": "",
  "body": " A permutation matrix shuffles the rows of pixels into an unrecognizable image (a). Since , multiplying by restores the original exactly (b).    Scrambled: .   Horizontal bands of gray in no discernible order, the rows of the illustration shuffled     Restored: .   The original grayscale illustration, recovered exactly     "
},
{
  "id": "rem-images-encryption",
  "level": "2",
  "url": "sec-images-as-matrices.html#rem-images-encryption",
  "type": "Remark",
  "number": "4.84",
  "title": "Is This Encryption?",
  "body": " Is This Encryption?  It is tempting to call this encryption, and in a very weak sense it is: is the key, is the ciphertext, and is the decryption key. But no pixel has been changed, only moved, so the shuffled image has exactly the same collection of rows as the original and is easily unscrambled by anyone willing to match up the edges. The mathematics that matters here is not the secrecy: it is that an invertible matrix loses nothing, and a non-invertible one does. Multiplying by a matrix that is not invertible averaging neighbouring rows, say, or discarding every second one also produces a new picture, but there is then no matrix that undoes it.  "
},
{
  "id": "sec-subspaces",
  "level": "1",
  "url": "sec-subspaces.html",
  "type": "Section",
  "number": "5.1",
  "title": "Subspaces",
  "body": " Subspaces   Some subsets of are closed under the two operations we care about: adding two of their vectors, or scaling one, never takes you outside the subset. These are the subspaces, and they turn out to be exactly the spans.    Definition and Examples   Subspace   Let be a nonempty collection of vectors in . Then is a subspace if whenever and are scalars and and are vectors in , is also in .     Which of These Is a Subspace?   Each collection of vectors described below is a subset of or of . Which one is a subspace?    A plane through the origin in .  A line not containing the origin in .       (A) Yes, this is a subspace.   This subset of contains the zero vector.   If two vectors are on this plane, so is any linear combination of them.      (B) No, this is not a subspace. Note that, for example, is in the subset of vectors drawn along the line, however is not. Hence this subset of vectors in is NOT a subspace of .     A plane through the origin in is closed under linear combinations: if and lie in , so does . The dashed lines complete the parallelogram on and , which stays inside the plane. In the web version the picture can be rotated.    A flat, tilted patch of a plane through the origin in three-dimensional space, with the three coordinate axes. Two arrows start at the origin and lie in the plane: a wine arrow for the vector u and a mustard arrow for the vector v. Each is extended along its own direction to a dot, a u on the line of u and b v on the line of v. Dashed lines from the two dots complete a parallelogram inside the plane, and a dark arrow from the origin to its far corner is the linear combination a u plus b v, which also lies in the plane.       A line in that misses the origin is not a subspace: lies on the line but does not.           \\vec{u}     -\\vec{u}                 True or False?   Any subspace of contains the zero vector.    This is true. Note that since a subspace is nonempty, it has at least one element . But then is in since is closed under scalar multiplication.     A Set That Misses the Origin   Is the set a subspace of ?    No. Clearly , since is an inconsistent system: it would need and at once.     A Line through the Origin Is a Subspace   Is the set a subspace of ?    Yes.   (I) Choose to see that .   (II) For any and in , is also in . If and , then    shows together with two such vectors and a linear combination of them.   The set is the line through the origin in the direction of . The vectors and of lie along this line, and so does every linear combination . In the web version the picture can be rotated.    The three coordinate axes and a straight line T through the origin, which runs forward and downward in the plane of the x-axis and the z-axis. A dot on the line marks the vector with entries 1, 0, negative 1; dashed segments join it to the point 1 on the x-axis and to the point negative 1 on the z-axis. Three arrows start at the origin and lie along the line: a wine arrow u that points the same way as that vector, a mustard arrow v that points the opposite way, and a longer dark arrow a u plus b v that also points the opposite way.         Examples of Subspaces of   Describe each of the following subspaces of geometrically, and write it as the span of a set of vectors.    .     .     . Show that it is also the span of , and .        (I)  . Note that this is a line that passes through the origin and can be thought of as . See .   The subspace is the line through the origin. It is spanned by , the corner of the unit cube opposite the origin. In the web version the picture can be rotated.    The three coordinate axes and a straight line H 1 through the origin that rises away from all three axes at the same rate. A wine arrow from the origin along the line ends at the point with entries 1, 1, 1. The edges of the unit cube are dashed, and the arrow is the diagonal of the cube from the origin to the opposite corner.       (II)  . Note that this is a plane that passes through the origin and can be thought of as . See .   The subspace is the plane through the origin. It contains the -axis and is spanned by and . In the web version the picture can be rotated.    The three coordinate axes and a patch of a vertical plane H 2 through the origin. The plane contains the z-axis and cuts the horizontal plane along the line where x equals y. Two arrows start at the origin and lie in the plane: a wine arrow to the point with entries 1, 1, 0, joined by dashed segments to the point 1 on the x-axis and the point 1 on the y-axis, and a mustard arrow up the z-axis to the point with entries 0, 0, 1. Faint lines parallel to the two arrows cover the patch.       (III)  since       Subspaces Are Spans   Subspaces Are Spans and Spans Are Subspaces   Let be a nonempty collection of vectors in . Then is a subspace of if and only if there exist vectors in whose span ( ) is :     We only show that if is a subspace, then . To complete the proof, one also has to argue the other direction: that is a subspace of . We leave that to the reader to think about.  If , then and we are done. Otherwise, pick a vector in . If , then we are done. If , then there exists another vector which is not in . Now consider . If , then we are done. Otherwise, pick .  If we continue this way, the process must stop with , where , and thus . The process must terminate because, as we discussed in , in , if then the set is linearly dependent.     Subspaces Are Spans of Linearly Independent Vectors   If is a subspace of and , then there exist linearly independent vectors of such that     Since and the other vectors we picked in the proof above are not in the span of the previous vectors, they must be linearly independent, as in part (b) of .     Recognizing a Subspace from a Parametrization   Is the set a subspace of ?    Yes, since which means .  Hence, from , we can conclude that is a subspace of . The set is a linearly independent spanning set for .  Note that can also be written as where this spanning set is not linearly independent, since .     "
},
{
  "id": "def-subspace",
  "level": "2",
  "url": "sec-subspaces.html#def-subspace",
  "type": "Definition",
  "number": "5.1",
  "title": "Subspace.",
  "body": " Subspace   Let be a nonempty collection of vectors in . Then is a subspace if whenever and are scalars and and are vectors in , is also in .   "
},
{
  "id": "eg-subspace-or-not",
  "level": "2",
  "url": "sec-subspaces.html#eg-subspace-or-not",
  "type": "Example",
  "number": "5.2",
  "title": "Which of These Is a Subspace?",
  "body": " Which of These Is a Subspace?   Each collection of vectors described below is a subset of or of . Which one is a subspace?    A plane through the origin in .  A line not containing the origin in .       (A) Yes, this is a subspace.   This subset of contains the zero vector.   If two vectors are on this plane, so is any linear combination of them.      (B) No, this is not a subspace. Note that, for example, is in the subset of vectors drawn along the line, however is not. Hence this subset of vectors in is NOT a subspace of .   "
},
{
  "id": "fig-plane-subspace",
  "level": "2",
  "url": "sec-subspaces.html#fig-plane-subspace",
  "type": "Figure",
  "number": "5.3",
  "title": "",
  "body": " A plane through the origin in is closed under linear combinations: if and lie in , so does . The dashed lines complete the parallelogram on and , which stays inside the plane. In the web version the picture can be rotated.    A flat, tilted patch of a plane through the origin in three-dimensional space, with the three coordinate axes. Two arrows start at the origin and lie in the plane: a wine arrow for the vector u and a mustard arrow for the vector v. Each is extended along its own direction to a dot, a u on the line of u and b v on the line of v. Dashed lines from the two dots complete a parallelogram inside the plane, and a dark arrow from the origin to its far corner is the linear combination a u plus b v, which also lies in the plane.     "
},
{
  "id": "fig-line-not-subspace",
  "level": "2",
  "url": "sec-subspaces.html#fig-line-not-subspace",
  "type": "Figure",
  "number": "5.4",
  "title": "",
  "body": " A line in that misses the origin is not a subspace: lies on the line but does not.           \\vec{u}     -\\vec{u}               "
},
{
  "id": "eg-subspace-contains-zero",
  "level": "2",
  "url": "sec-subspaces.html#eg-subspace-contains-zero",
  "type": "Example",
  "number": "5.5",
  "title": "True or False?",
  "body": " True or False?   Any subspace of contains the zero vector.    This is true. Note that since a subspace is nonempty, it has at least one element . But then is in since is closed under scalar multiplication.   "
},
{
  "id": "eg-not-subspace-affine",
  "level": "2",
  "url": "sec-subspaces.html#eg-not-subspace-affine",
  "type": "Example",
  "number": "5.6",
  "title": "A Set That Misses the Origin.",
  "body": " A Set That Misses the Origin   Is the set a subspace of ?    No. Clearly , since is an inconsistent system: it would need and at once.   "
},
{
  "id": "eg-subspace-line",
  "level": "2",
  "url": "sec-subspaces.html#eg-subspace-line",
  "type": "Example",
  "number": "5.7",
  "title": "A Line through the Origin Is a Subspace.",
  "body": " A Line through the Origin Is a Subspace   Is the set a subspace of ?    Yes.   (I) Choose to see that .   (II) For any and in , is also in . If and , then    shows together with two such vectors and a linear combination of them.   The set is the line through the origin in the direction of . The vectors and of lie along this line, and so does every linear combination . In the web version the picture can be rotated.    The three coordinate axes and a straight line T through the origin, which runs forward and downward in the plane of the x-axis and the z-axis. A dot on the line marks the vector with entries 1, 0, negative 1; dashed segments join it to the point 1 on the x-axis and to the point negative 1 on the z-axis. Three arrows start at the origin and lie along the line: a wine arrow u that points the same way as that vector, a mustard arrow v that points the opposite way, and a longer dark arrow a u plus b v that also points the opposite way.       "
},
{
  "id": "eg-subspaces-of-r3",
  "level": "2",
  "url": "sec-subspaces.html#eg-subspaces-of-r3",
  "type": "Example",
  "number": "5.9",
  "title": "Examples of Subspaces of <span class=\"process-math\">\\(\\R^3\\)<\/span>.",
  "body": " Examples of Subspaces of   Describe each of the following subspaces of geometrically, and write it as the span of a set of vectors.    .     .     . Show that it is also the span of , and .        (I)  . Note that this is a line that passes through the origin and can be thought of as . See .   The subspace is the line through the origin. It is spanned by , the corner of the unit cube opposite the origin. In the web version the picture can be rotated.    The three coordinate axes and a straight line H 1 through the origin that rises away from all three axes at the same rate. A wine arrow from the origin along the line ends at the point with entries 1, 1, 1. The edges of the unit cube are dashed, and the arrow is the diagonal of the cube from the origin to the opposite corner.       (II)  . Note that this is a plane that passes through the origin and can be thought of as . See .   The subspace is the plane through the origin. It contains the -axis and is spanned by and . In the web version the picture can be rotated.    The three coordinate axes and a patch of a vertical plane H 2 through the origin. The plane contains the z-axis and cuts the horizontal plane along the line where x equals y. Two arrows start at the origin and lie in the plane: a wine arrow to the point with entries 1, 1, 0, joined by dashed segments to the point 1 on the x-axis and the point 1 on the y-axis, and a mustard arrow up the z-axis to the point with entries 0, 0, 1. Faint lines parallel to the two arrows cover the patch.       (III)  since    "
},
{
  "id": "thm-subspaces-are-spans",
  "level": "2",
  "url": "sec-subspaces.html#thm-subspaces-are-spans",
  "type": "Theorem",
  "number": "5.12",
  "title": "Subspaces Are Spans and Spans Are Subspaces.",
  "body": " Subspaces Are Spans and Spans Are Subspaces   Let be a nonempty collection of vectors in . Then is a subspace of if and only if there exist vectors in whose span ( ) is :     We only show that if is a subspace, then . To complete the proof, one also has to argue the other direction: that is a subspace of . We leave that to the reader to think about.  If , then and we are done. Otherwise, pick a vector in . If , then we are done. If , then there exists another vector which is not in . Now consider . If , then we are done. Otherwise, pick .  If we continue this way, the process must stop with , where , and thus . The process must terminate because, as we discussed in , in , if then the set is linearly dependent.   "
},
{
  "id": "cor-subspaces-independent-spans",
  "level": "2",
  "url": "sec-subspaces.html#cor-subspaces-independent-spans",
  "type": "Corollary",
  "number": "5.13",
  "title": "Subspaces Are Spans of Linearly Independent Vectors.",
  "body": " Subspaces Are Spans of Linearly Independent Vectors   If is a subspace of and , then there exist linearly independent vectors of such that     Since and the other vectors we picked in the proof above are not in the span of the previous vectors, they must be linearly independent, as in part (b) of .   "
},
{
  "id": "eg-subspace-of-r3-parametrized",
  "level": "2",
  "url": "sec-subspaces.html#eg-subspace-of-r3-parametrized",
  "type": "Example",
  "number": "5.14",
  "title": "Recognizing a Subspace from a Parametrization.",
  "body": " Recognizing a Subspace from a Parametrization   Is the set a subspace of ?    Yes, since which means .  Hence, from , we can conclude that is a subspace of . The set is a linearly independent spanning set for .  Note that can also be written as where this spanning set is not linearly independent, since .   "
},
{
  "id": "sec-basis-dimension",
  "level": "1",
  "url": "sec-basis-dimension.html",
  "type": "Section",
  "number": "5.2",
  "title": "Basis and Dimension",
  "body": " Basis and Dimension   Basis of a Subspace   Basis   Let be a subspace of . Then is called a basis for if the following conditions hold:      ( );     is linearly independent ( ).        Two Different Bases for the Same Subspace   Consider the -plane, i.e., . Find two different bases for .    The most obvious basis is , since and   But it is not the only one. Take . Then and   A subspace has many bases but, as we are about to see, they all have the same size.     Two different bases for the -plane , seen from above: on the left and on the right. The pale lines are the grid of each basis: the lines parallel to its two vectors.   Two pictures of the xy-plane seen from above. On the left, the basis vectors e 1 and e 2 with a grid of squares; on the right, the basis vectors e 1 and e 1 plus e 2 with a grid of slanted parallelograms.                       x  y   H    \\vec{e}_1     \\vec{e}_2   \\mathcal{B}_1 = \\{\\vec{e}_1,\\ \\vec{e}_2\\}                       x  y   H    \\vec{e}_1     \\vec{e}_1+\\vec{e}_2   \\mathcal{B}_2 = \\{\\vec{e}_1,\\ \\vec{e}_1 + \\vec{e}_2\\}                          Write a vector in each basis. In you choose a vector of , and the two pictures show it as a combination of the vectors of and of . The vector is the same in both pictures; only the weights change. Before moving it, predict the weights of in .   One vector of , written in each basis of . In the interactive figure the sliders, or the handle at the tip of the vector, set and ; the olive and mustard arrows are the multiples of the two basis vectors that add up to the vector, and the readout gives the weights. The printed picture shows .      All Bases Have the Same Size   Spanning Sets Are at Least as Large as Independent Sets   Suppose is a linearly independent set of vectors in , and each is contained in . Then .  In words, spanning sets have at least as many vectors as linearly independent sets.    Since each is in , there exist scalars such that   Suppose for a contradiction that . Then the matrix has fewer rows, , than columns, . Then the system has a nontrivial solution ( ); that is, there is a such that . In other words,   Therefore which contradicts the assumption that is linearly independent, because not all the are zero. Thus this contradiction indicates that .     Any Two Bases Have the Same Size   Let be a subspace of and suppose and are two bases for . Then .    Note that any spanning set has at least as many vectors as a basis, by . Also, any basis is itself a spanning set. Hence:      is a basis and is a spanning set, therefore .     is a basis and is a spanning set, therefore .     Together these give .      Dimension   Dimension   Let be a subspace of . Then the dimension of is the number of vectors in a basis of . For the subspace , which contains no linearly independent set of vectors, we define .     Why the Definition Makes Sense  This definition makes sense only because of : different bases could otherwise give different answers. That a nonzero subspace has a basis at all is .    Computing Dimensions   What is the dimension of the following subspaces of ?        is a line through the origin ( ) with the direction vector and , hence   For , write . Then , which is a plane through the origin, and Note that any two vectors on the plane that are linearly independent can be used here. Hence      "
},
{
  "id": "def-basis",
  "level": "2",
  "url": "sec-basis-dimension.html#def-basis",
  "type": "Definition",
  "number": "5.15",
  "title": "Basis.",
  "body": " Basis   Let be a subspace of . Then is called a basis for if the following conditions hold:      ( );     is linearly independent ( ).      "
},
{
  "id": "eg-two-bases",
  "level": "2",
  "url": "sec-basis-dimension.html#eg-two-bases",
  "type": "Example",
  "number": "5.16",
  "title": "Two Different Bases for the Same Subspace.",
  "body": " Two Different Bases for the Same Subspace   Consider the -plane, i.e., . Find two different bases for .    The most obvious basis is , since and   But it is not the only one. Take . Then and   A subspace has many bases but, as we are about to see, they all have the same size.   "
},
{
  "id": "fig-two-bases",
  "level": "2",
  "url": "sec-basis-dimension.html#fig-two-bases",
  "type": "Figure",
  "number": "5.17",
  "title": "",
  "body": " Two different bases for the -plane , seen from above: on the left and on the right. The pale lines are the grid of each basis: the lines parallel to its two vectors.   Two pictures of the xy-plane seen from above. On the left, the basis vectors e 1 and e 2 with a grid of squares; on the right, the basis vectors e 1 and e 1 plus e 2 with a grid of slanted parallelograms.                       x  y   H    \\vec{e}_1     \\vec{e}_2   \\mathcal{B}_1 = \\{\\vec{e}_1,\\ \\vec{e}_2\\}                       x  y   H    \\vec{e}_1     \\vec{e}_1+\\vec{e}_2   \\mathcal{B}_2 = \\{\\vec{e}_1,\\ \\vec{e}_1 + \\vec{e}_2\\}                        "
},
{
  "id": "fig-two-bases-interactive",
  "level": "2",
  "url": "sec-basis-dimension.html#fig-two-bases-interactive",
  "type": "Figure",
  "number": "5.18",
  "title": "",
  "body": " One vector of , written in each basis of . In the interactive figure the sliders, or the handle at the tip of the vector, set and ; the olive and mustard arrows are the multiples of the two basis vectors that add up to the vector, and the readout gives the weights. The printed picture shows .   "
},
{
  "id": "thm-spanning-vs-independent",
  "level": "2",
  "url": "sec-basis-dimension.html#thm-spanning-vs-independent",
  "type": "Theorem",
  "number": "5.19",
  "title": "Spanning Sets Are at Least as Large as Independent Sets.",
  "body": " Spanning Sets Are at Least as Large as Independent Sets   Suppose is a linearly independent set of vectors in , and each is contained in . Then .  In words, spanning sets have at least as many vectors as linearly independent sets.    Since each is in , there exist scalars such that   Suppose for a contradiction that . Then the matrix has fewer rows, , than columns, . Then the system has a nontrivial solution ( ); that is, there is a such that . In other words,   Therefore which contradicts the assumption that is linearly independent, because not all the are zero. Thus this contradiction indicates that .   "
},
{
  "id": "thm-bases-same-size",
  "level": "2",
  "url": "sec-basis-dimension.html#thm-bases-same-size",
  "type": "Theorem",
  "number": "5.20",
  "title": "Any Two Bases Have the Same Size.",
  "body": " Any Two Bases Have the Same Size   Let be a subspace of and suppose and are two bases for . Then .    Note that any spanning set has at least as many vectors as a basis, by . Also, any basis is itself a spanning set. Hence:      is a basis and is a spanning set, therefore .     is a basis and is a spanning set, therefore .     Together these give .   "
},
{
  "id": "def-dimension",
  "level": "2",
  "url": "sec-basis-dimension.html#def-dimension",
  "type": "Definition",
  "number": "5.21",
  "title": "Dimension.",
  "body": " Dimension   Let be a subspace of . Then the dimension of is the number of vectors in a basis of . For the subspace , which contains no linearly independent set of vectors, we define .   "
},
{
  "id": "rem-dimension-well-defined",
  "level": "2",
  "url": "sec-basis-dimension.html#rem-dimension-well-defined",
  "type": "Remark",
  "number": "5.22",
  "title": "Why the Definition Makes Sense.",
  "body": " Why the Definition Makes Sense  This definition makes sense only because of : different bases could otherwise give different answers. That a nonzero subspace has a basis at all is .  "
},
{
  "id": "eg-dimension",
  "level": "2",
  "url": "sec-basis-dimension.html#eg-dimension",
  "type": "Example",
  "number": "5.23",
  "title": "Computing Dimensions.",
  "body": " Computing Dimensions   What is the dimension of the following subspaces of ?        is a line through the origin ( ) with the direction vector and , hence   For , write . Then , which is a plane through the origin, and Note that any two vectors on the plane that are linearly independent can be used here. Hence    "
},
{
  "id": "sec-column-null-space",
  "level": "1",
  "url": "sec-column-null-space.html",
  "type": "Section",
  "number": "5.3",
  "title": "Column Space, Null Space, and Rank",
  "body": " Column Space, Null Space, and Rank   Every matrix carries two subspaces with it: the span of its columns, and the set of vectors it sends to zero. Their dimensions are linked by a single identity, and together they let us restate the Invertible Matrix Theorem in geometric language.    Column Space and Rank   Column Space and Rank   Let be an matrix.     The column space of is the span ( ) of the columns of and is denoted by .    The rank of is the dimension ( ) of the column space of and is denoted by .       The column space of an matrix is a subspace of ( ). Build the proof. In the Parsons exercise, arrange the valid blocks into a proof, leaving one incorrect block unused. Remember that the linear combinations of the columns of are exactly the vectors with in ( ), so and that multiplication by preserves linear combinations ( ). Drag the blocks, or Tab into the puzzle and follow its keyboard instructions. Use the arrow keys and Space or Enter to select, move, and drop blocks. Select Check for feedback or Reset to start again.   Reconstruct the Proof   The Column Space Is a Subspace   Let be an matrix. Prove that is a subspace of .     First, is not empty: , so is in .    Now let and be vectors in , and let and be scalars.    Then and for some vectors and in .    Since multiplication by preserves linear combinations, .    So is times a vector of , which means that is in .    Hence is a subspace of .    Then and are two of the columns of .     A vector in is a linear combination of the columns of , that is, a vector of the form . It need not be one of the columns.      Finding the Rank and Column Space   Find the rank of the matrix and describe the column space efficiently:     Let us find the reduced row-echelon form of :   The pivots sit in columns and . Note that   Why does this work? Writing for the columns of the reduced row-echelon matrix, note that is a linearly independent set and . Also only has the trivial solution. Row operations do not change which linear relations hold among the columns ( ), so similar statements hold for the columns of : and only has the trivial solution.   All five columns of drawn as vectors in , labelled . The pivot columns and are highlighted in olive green; the other three columns are grey, and every one of them lies in the olive green plane . Five columns, but only two independent directions: . Press animate to watch the columns appear one at a time, and drag to rotate viewed edge-on, the plane is razor thin.       Rank and Pivots  The rank of is equal to the number of pivots in . A basis for is given by the columns of the original matrix in the pivot positions.     Null Space of a Matrix and Kernel of a Transformation   Null Space of a Matrix   Let be an matrix. The null space of is the set of all solutions of the homogeneous equation ( ):     The null space of an matrix is a subspace of ( ). Build the proof. In the Parsons exercise, arrange the valid blocks into a proof, leaving one incorrect block unused. As for the column space ( ), the proof uses that multiplication by preserves linear combinations ( ). Drag the blocks, or Tab into the puzzle and follow its keyboard instructions. Use the arrow keys and Space or Enter to select, move, and drop blocks. Select Check for feedback or Reset to start again.   Reconstruct the Proof   The Null Space Is a Subspace   Let be an matrix. Prove that is a subspace of .     First, is not empty: , so is in .    Now let and be vectors in , and let and be scalars.    Then and .    Since multiplication by preserves linear combinations, .    The right side is , so is in .    Hence is a subspace of .    Then and , because and .     A vector in is a solution of . It need not be the zero vector: a homogeneous system can have nontrivial solutions.      Finding a Null Space   Find for .    We solve :   With free, the rows give and , so which is a line through the origin.  Also, since the spanning set of consists of a single vector, we have .   Both subspaces of this matrix at once, for with . The deep wine line on the left is : drag along it and the output never leaves . The olive green plane on the right is : drag and only outputs on that plane are reachable. A line plus a plane makes dimensions the rank nullity relation of the next subsection. (Drag inside a pane to rotate it.)      The null space belongs to a matrix. The same idea for a transformation has its own name.   Kernel of a Transformation   Let be a linear transformation. The kernel of is the set of all inputs that sends to the zero vector:      Two Names, One Set  For a matrix transformation , the condition is the equation . Therefore   In these notes the two words are kept apart: is always followed by a matrix, and by a transformation. We speak of the null space of the matrix  and of the kernel of the transformation  . Both live in the domain , not in the codomain .    The Null Space of and the Kernel of   Let , and let be its matrix transformation, .    Find .  Find .   Find all vectors that sends to the same output as .        (a) We solve : With free, the first row gives , so a line through the origin in .   (b) By , the kernel of consists of the vectors with , that is, with . This is the equation solved in part (a), so Parts (a) and (b) describe one set from two points of view: as the solutions of a homogeneous system whose coefficient matrix is , and as the inputs that sends to the zero vector. As a check, Notice that the kernel is a line in the domain , although the outputs of are vectors in .   (c) First, . Since is linear ( ), So the vectors we want are the line through parallel to the kernel. For instance, gives , and indeed   This is in the language of transformations: two inputs have the same output exactly when they differ by a vector of the kernel. In particular is not one-to-one, because its kernel contains nonzero vectors ( ).     Explore the kernel. In you move an input around the domain of the transformation of . Before starting, predict what happens to the output when the input slides along a line parallel to the kernel.   The kernel of for . The wine line is . In the interactive figure the sliders, or the handle at the tip of the vector, set the input; the readout gives , which is the zero vector exactly when the input is on the wine line, and the dashed line marks all inputs with the same output. The printed picture shows that and , which differ by the kernel vector , are both sent to .      The Rank Nullity Relation   Rank and Nullity   Let be an matrix. Then      Checking the Rank Nullity Relation   Consider from . Find and , and check that they satisfy .    After row reduction, we saw that which has two leading s, hence .  Also, we saw that . Furthermore is , which means . Then    The rank nullity relation seen for . In the input pane, the deep wine line is (dimension ): the olive green starts at the null-space vector , and the entire line is sent to . In the output pane, the olive green plane is (dimension ). Of the three input dimensions, one is crushed to zero and two survive as the column space: . Drag or , or drag inside a pane to rotate it.       Rank and Nullity Without the Entries   A matrix has size . Its entries are not given. All we know is that the solution set of is a plane through the origin. Answer each part, then select Check Me to see feedback. You can change an answer and check again.     The null space is a subspace of , where is . The dimension of is , and is .        Yes: is defined only when has one entry for each of the columns, so the plane lies in .        is the number of rows, so the outputs are in . The solutions themselves have one entry for each column.       The question is how many entries each vector of the plane has. A solution of has one entry for each column of .         Yes: a plane through the origin has a basis of two vectors.       A plane through the origin is the span of two linearly independent vectors. How many vectors are in a basis of it?         Yes. By , .       That is . By , the rank and add up to the number of columns, .        has only rows, so it has at most pivots and its rank cannot be . Use with .       Use , with equal to the number of columns of .         Which of these statements must be true? Select all of them.      The equation is consistent for every in .    Consistent for every : this must be true. Since , there is a pivot in each of the four rows of ( ), so row reduction of can never produce a row . In other words, .      The transformation is one-to-one.    One-to-one: this is false. The plane contains nonzero vectors, and sends all of them to ( ).      For every in , the equation has infinitely many solutions.    Infinitely many solutions for every : this must be true. The equation is consistent, and adding any vector of the plane to one solution gives another solution ( ).      Some four columns of form a basis of .    Some four columns form a basis of : this must be true. The four pivot columns of are a basis of ( ), and .      The first four columns of form a basis of .    The first four columns: this need not be true, because the pivots can be in any four columns. For example, has rank and a plane for its null space, but its fourth column is the zero vector.         The Invertible Matrix Theorem (Continued)   The Invertible Matrix Theorem, Continued   Let be an matrix. The following conditions are equivalent.    is an invertible matrix.  .  .  .      In we discussed the following equivalences, which we can now express in terms of rank, null space, and column space of :      is an invertible matrix the columns of are linearly independent  ( ).     is an invertible matrix the columns of span   .     is an invertible matrix  has only the trivial solution  .        "
},
{
  "id": "def-column-space",
  "level": "2",
  "url": "sec-column-null-space.html#def-column-space",
  "type": "Definition",
  "number": "5.24",
  "title": "Column Space and Rank.",
  "body": " Column Space and Rank   Let be an matrix.     The column space of is the span ( ) of the columns of and is denoted by .    The rank of is the dimension ( ) of the column space of and is denoted by .      "
},
{
  "id": "ex-column-space-subspace-parsons",
  "level": "2",
  "url": "sec-column-null-space.html#ex-column-space-subspace-parsons",
  "type": "Checkpoint",
  "number": "5.25",
  "title": "The Column Space Is a Subspace.",
  "body": " The Column Space Is a Subspace   Let be an matrix. Prove that is a subspace of .     First, is not empty: , so is in .    Now let and be vectors in , and let and be scalars.    Then and for some vectors and in .    Since multiplication by preserves linear combinations, .    So is times a vector of , which means that is in .    Hence is a subspace of .    Then and are two of the columns of .     A vector in is a linear combination of the columns of , that is, a vector of the form . It need not be one of the columns.   "
},
{
  "id": "eg-rank-column-space",
  "level": "2",
  "url": "sec-column-null-space.html#eg-rank-column-space",
  "type": "Example",
  "number": "5.26",
  "title": "Finding the Rank and Column Space.",
  "body": " Finding the Rank and Column Space   Find the rank of the matrix and describe the column space efficiently:     Let us find the reduced row-echelon form of :   The pivots sit in columns and . Note that   Why does this work? Writing for the columns of the reduced row-echelon matrix, note that is a linearly independent set and . Also only has the trivial solution. Row operations do not change which linear relations hold among the columns ( ), so similar statements hold for the columns of : and only has the trivial solution.   All five columns of drawn as vectors in , labelled . The pivot columns and are highlighted in olive green; the other three columns are grey, and every one of them lies in the olive green plane . Five columns, but only two independent directions: . Press animate to watch the columns appear one at a time, and drag to rotate viewed edge-on, the plane is razor thin.     "
},
{
  "id": "obs-rank-is-pivots",
  "level": "2",
  "url": "sec-column-null-space.html#obs-rank-is-pivots",
  "type": "Observation",
  "number": "5.28",
  "title": "Rank and Pivots.",
  "body": " Rank and Pivots  The rank of is equal to the number of pivots in . A basis for is given by the columns of the original matrix in the pivot positions.  "
},
{
  "id": "def-null-space",
  "level": "2",
  "url": "sec-column-null-space.html#def-null-space",
  "type": "Definition",
  "number": "5.29",
  "title": "Null Space of a Matrix.",
  "body": " Null Space of a Matrix   Let be an matrix. The null space of is the set of all solutions of the homogeneous equation ( ):    "
},
{
  "id": "ex-null-space-subspace-parsons",
  "level": "2",
  "url": "sec-column-null-space.html#ex-null-space-subspace-parsons",
  "type": "Checkpoint",
  "number": "5.30",
  "title": "The Null Space Is a Subspace.",
  "body": " The Null Space Is a Subspace   Let be an matrix. Prove that is a subspace of .     First, is not empty: , so is in .    Now let and be vectors in , and let and be scalars.    Then and .    Since multiplication by preserves linear combinations, .    The right side is , so is in .    Hence is a subspace of .    Then and , because and .     A vector in is a solution of . It need not be the zero vector: a homogeneous system can have nontrivial solutions.   "
},
{
  "id": "eg-null-space",
  "level": "2",
  "url": "sec-column-null-space.html#eg-null-space",
  "type": "Example",
  "number": "5.31",
  "title": "Finding a Null Space.",
  "body": " Finding a Null Space   Find for .    We solve :   With free, the rows give and , so which is a line through the origin.  Also, since the spanning set of consists of a single vector, we have .   Both subspaces of this matrix at once, for with . The deep wine line on the left is : drag along it and the output never leaves . The olive green plane on the right is : drag and only outputs on that plane are reachable. A line plus a plane makes dimensions the rank nullity relation of the next subsection. (Drag inside a pane to rotate it.)     "
},
{
  "id": "def-kernel",
  "level": "2",
  "url": "sec-column-null-space.html#def-kernel",
  "type": "Definition",
  "number": "5.33",
  "title": "Kernel of a Transformation.",
  "body": " Kernel of a Transformation   Let be a linear transformation. The kernel of is the set of all inputs that sends to the zero vector:    "
},
{
  "id": "obs-kernel-is-null-space",
  "level": "2",
  "url": "sec-column-null-space.html#obs-kernel-is-null-space",
  "type": "Observation",
  "number": "5.34",
  "title": "Two Names, One Set.",
  "body": " Two Names, One Set  For a matrix transformation , the condition is the equation . Therefore   In these notes the two words are kept apart: is always followed by a matrix, and by a transformation. We speak of the null space of the matrix  and of the kernel of the transformation  . Both live in the domain , not in the codomain .  "
},
{
  "id": "eg-null-space-and-kernel",
  "level": "2",
  "url": "sec-column-null-space.html#eg-null-space-and-kernel",
  "type": "Example",
  "number": "5.35",
  "title": "The Null Space of <span class=\"process-math\">\\(A\\)<\/span> and the Kernel of <span class=\"process-math\">\\(T_A\\)<\/span>.",
  "body": " The Null Space of and the Kernel of   Let , and let be its matrix transformation, .    Find .  Find .   Find all vectors that sends to the same output as .        (a) We solve : With free, the first row gives , so a line through the origin in .   (b) By , the kernel of consists of the vectors with , that is, with . This is the equation solved in part (a), so Parts (a) and (b) describe one set from two points of view: as the solutions of a homogeneous system whose coefficient matrix is , and as the inputs that sends to the zero vector. As a check, Notice that the kernel is a line in the domain , although the outputs of are vectors in .   (c) First, . Since is linear ( ), So the vectors we want are the line through parallel to the kernel. For instance, gives , and indeed   This is in the language of transformations: two inputs have the same output exactly when they differ by a vector of the kernel. In particular is not one-to-one, because its kernel contains nonzero vectors ( ).   "
},
{
  "id": "fig-kernel-interactive",
  "level": "2",
  "url": "sec-column-null-space.html#fig-kernel-interactive",
  "type": "Figure",
  "number": "5.36",
  "title": "",
  "body": " The kernel of for . The wine line is . In the interactive figure the sliders, or the handle at the tip of the vector, set the input; the readout gives , which is the zero vector exactly when the input is on the wine line, and the dashed line marks all inputs with the same output. The printed picture shows that and , which differ by the kernel vector , are both sent to .   "
},
{
  "id": "thm-rank-nullity",
  "level": "2",
  "url": "sec-column-null-space.html#thm-rank-nullity",
  "type": "Theorem",
  "number": "5.37",
  "title": "Rank and Nullity.",
  "body": " Rank and Nullity   Let be an matrix. Then    "
},
{
  "id": "eg-rank-nullity",
  "level": "2",
  "url": "sec-column-null-space.html#eg-rank-nullity",
  "type": "Example",
  "number": "5.38",
  "title": "Checking the Rank–Nullity Relation.",
  "body": " Checking the Rank Nullity Relation   Consider from . Find and , and check that they satisfy .    After row reduction, we saw that which has two leading s, hence .  Also, we saw that . Furthermore is , which means . Then    The rank nullity relation seen for . In the input pane, the deep wine line is (dimension ): the olive green starts at the null-space vector , and the entire line is sent to . In the output pane, the olive green plane is (dimension ). Of the three input dimensions, one is crushed to zero and two survive as the column space: . Drag or , or drag inside a pane to rotate it.     "
},
{
  "id": "ck-rank-without-entries",
  "level": "2",
  "url": "sec-column-null-space.html#ck-rank-without-entries",
  "type": "Checkpoint",
  "number": "5.40",
  "title": "Rank and Nullity Without the Entries.",
  "body": " Rank and Nullity Without the Entries   A matrix has size . Its entries are not given. All we know is that the solution set of is a plane through the origin. Answer each part, then select Check Me to see feedback. You can change an answer and check again.     The null space is a subspace of , where is . The dimension of is , and is .        Yes: is defined only when has one entry for each of the columns, so the plane lies in .        is the number of rows, so the outputs are in . The solutions themselves have one entry for each column.       The question is how many entries each vector of the plane has. A solution of has one entry for each column of .         Yes: a plane through the origin has a basis of two vectors.       A plane through the origin is the span of two linearly independent vectors. How many vectors are in a basis of it?         Yes. By , .       That is . By , the rank and add up to the number of columns, .        has only rows, so it has at most pivots and its rank cannot be . Use with .       Use , with equal to the number of columns of .         Which of these statements must be true? Select all of them.      The equation is consistent for every in .    Consistent for every : this must be true. Since , there is a pivot in each of the four rows of ( ), so row reduction of can never produce a row . In other words, .      The transformation is one-to-one.    One-to-one: this is false. The plane contains nonzero vectors, and sends all of them to ( ).      For every in , the equation has infinitely many solutions.    Infinitely many solutions for every : this must be true. The equation is consistent, and adding any vector of the plane to one solution gives another solution ( ).      Some four columns of form a basis of .    Some four columns form a basis of : this must be true. The four pivot columns of are a basis of ( ), and .      The first four columns of form a basis of .    The first four columns: this need not be true, because the pivots can be in any four columns. For example, has rank and a plane for its null space, but its fourth column is the zero vector.      "
},
{
  "id": "thm-imt-continued",
  "level": "2",
  "url": "sec-column-null-space.html#thm-imt-continued",
  "type": "Theorem",
  "number": "5.41",
  "title": "The Invertible Matrix Theorem, Continued.",
  "body": " The Invertible Matrix Theorem, Continued   Let be an matrix. The following conditions are equivalent.    is an invertible matrix.  .  .  .      In we discussed the following equivalences, which we can now express in terms of rank, null space, and column space of :      is an invertible matrix the columns of are linearly independent  ( ).     is an invertible matrix the columns of span   .     is an invertible matrix  has only the trivial solution  .      "
},
{
  "id": "sec-cofactor-expansion",
  "level": "1",
  "url": "sec-cofactor-expansion.html",
  "type": "Section",
  "number": "6.1",
  "title": "Cofactor Expansion",
  "body": " Cofactor Expansion   The determinant attaches a single number to a square matrix, and that number decides invertibility. We define it recursively, by expressing an determinant in terms of determinants.  The number also has a geometric meaning: for a matrix, is the area of the parallelogram spanned by the columns of . That is the picture to keep in mind while we compute.   For , the columns and span a parallelogram of area . A matrix with determinant flattens the parallelogram to a segment exactly when it fails to be invertible.           \\vec{u}     \\vec{v}       |\\det A| = 5                   Minors and Cofactors  The recursion starts with matrices, where the determinant is given by a formula: This is the number that decides whether a matrix has an inverse ( ).   Sign, Minor, and Cofactor   Let be an matrix.     The sign of the position is .    The th minor of , denoted , is the determinant of the matrix obtained from deleting the th row and the th column of .    The -cofactor of an matrix is .        Computing a Minor and a Cofactor   Let . Compute and .    For a matrix the signs are   Deleting row and column leaves and therefore       Cofactor Expansion Along a Row or Column   Cofactor Expansion Along Row or Column   If is an matrix, then (cofactor expansion along row ), and (cofactor expansion along column ).     Two Expansions, One Answer   Let . Compute by expanding along the first row and again along the third column.     Cofactor expansion along the first row.     Cofactor expansion along the third column.    Both expansions agree, as they must.     Choose the Row or Column with the Most Zeros  Since any row or column may be used, it pays to choose the one with the most zeros: each zero entry kills a whole minor.    A Determinant   Let . Find .    The fourth row is , with two zeros, so we expand along it:   Each remaining determinant also has a row with two zeros:       Determinants of Triangular Matrices   Triangular Matrices      An matrix is called upper triangular if all entries below the main diagonal are zero.    An matrix is called lower triangular if all entries above the main diagonal are zero.    An matrix is called triangular if it is upper triangular or lower triangular.        Determinant of a Triangular Matrix   If is an triangular matrix, then i.e., is the product of the entries of the main diagonal of .    For example, for an upper triangular matrix , expanding along the first column leaves a single term at each stage: The general case follows by induction on .     "
},
{
  "id": "fig-det-area",
  "level": "2",
  "url": "sec-cofactor-expansion.html#fig-det-area",
  "type": "Figure",
  "number": "6.1",
  "title": "",
  "body": " For , the columns and span a parallelogram of area . A matrix with determinant flattens the parallelogram to a segment exactly when it fails to be invertible.           \\vec{u}     \\vec{v}       |\\det A| = 5                "
},
{
  "id": "def-minor-cofactor",
  "level": "2",
  "url": "sec-cofactor-expansion.html#def-minor-cofactor",
  "type": "Definition",
  "number": "6.2",
  "title": "Sign, Minor, and Cofactor.",
  "body": " Sign, Minor, and Cofactor   Let be an matrix.     The sign of the position is .    The th minor of , denoted , is the determinant of the matrix obtained from deleting the th row and the th column of .    The -cofactor of an matrix is .      "
},
{
  "id": "eg-minor-cofactor",
  "level": "2",
  "url": "sec-cofactor-expansion.html#eg-minor-cofactor",
  "type": "Example",
  "number": "6.3",
  "title": "Computing a Minor and a Cofactor.",
  "body": " Computing a Minor and a Cofactor   Let . Compute and .    For a matrix the signs are   Deleting row and column leaves and therefore    "
},
{
  "id": "def-cofactor-expansion",
  "level": "2",
  "url": "sec-cofactor-expansion.html#def-cofactor-expansion",
  "type": "Definition",
  "number": "6.4",
  "title": "Cofactor Expansion Along Row <span class=\"process-math\">\\(i\\)<\/span> or Column <span class=\"process-math\">\\(j\\)<\/span>.",
  "body": " Cofactor Expansion Along Row or Column   If is an matrix, then (cofactor expansion along row ), and (cofactor expansion along column ).   "
},
{
  "id": "eg-cofactor-expansion",
  "level": "2",
  "url": "sec-cofactor-expansion.html#eg-cofactor-expansion",
  "type": "Example",
  "number": "6.5",
  "title": "Two Expansions, One Answer.",
  "body": " Two Expansions, One Answer   Let . Compute by expanding along the first row and again along the third column.     Cofactor expansion along the first row.     Cofactor expansion along the third column.    Both expansions agree, as they must.   "
},
{
  "id": "rem-choose-row-with-zeros",
  "level": "2",
  "url": "sec-cofactor-expansion.html#rem-choose-row-with-zeros",
  "type": "Remark",
  "number": "6.6",
  "title": "Choose the Row or Column with the Most Zeros.",
  "body": " Choose the Row or Column with the Most Zeros  Since any row or column may be used, it pays to choose the one with the most zeros: each zero entry kills a whole minor.  "
},
{
  "id": "eg-four-by-four-det",
  "level": "2",
  "url": "sec-cofactor-expansion.html#eg-four-by-four-det",
  "type": "Example",
  "number": "6.7",
  "title": "A <span class=\"process-math\">\\(4 \\times 4\\)<\/span> Determinant.",
  "body": " A Determinant   Let . Find .    The fourth row is , with two zeros, so we expand along it:   Each remaining determinant also has a row with two zeros:    "
},
{
  "id": "def-triangular",
  "level": "2",
  "url": "sec-cofactor-expansion.html#def-triangular",
  "type": "Definition",
  "number": "6.8",
  "title": "Triangular Matrices.",
  "body": " Triangular Matrices      An matrix is called upper triangular if all entries below the main diagonal are zero.    An matrix is called lower triangular if all entries above the main diagonal are zero.    An matrix is called triangular if it is upper triangular or lower triangular.      "
},
{
  "id": "thm-triangular-determinant",
  "level": "2",
  "url": "sec-cofactor-expansion.html#thm-triangular-determinant",
  "type": "Theorem",
  "number": "6.9",
  "title": "Determinant of a Triangular Matrix.",
  "body": " Determinant of a Triangular Matrix   If is an triangular matrix, then i.e., is the product of the entries of the main diagonal of .    For example, for an upper triangular matrix , expanding along the first column leaves a single term at each stage: The general case follows by induction on .   "
},
{
  "id": "sec-determinants-row-operations",
  "level": "1",
  "url": "sec-determinants-row-operations.html",
  "type": "Section",
  "number": "6.2",
  "title": "Determinants and Row Operations",
  "body": " Determinants and Row Operations   Cofactor expansion is expensive for large matrices. Row reduction is cheap, and makes triangular determinants trivial. To combine the two, we need to know exactly what each elementary row operation does to a determinant.    How Do Elementary Row Operations Affect Determinants?   Let . Computing by cofactor expansion ( ) along row (or column) yields   Suppose , , and are obtained from by interchanging rows and , multiplying row by , and adding twice row to row , respectively, i.e., How do elementary operations affect the determinant?       So interchanging rows flipped the sign, scaling a row scaled the determinant, and adding a multiple of one row to another left it alone.     Row Operations and Determinants   Let be an matrix.     If is obtained from by exchanging two different rows of , then .    If is obtained from by multiplying a row of by a scalar , then .    If is obtained from by adding times one row of to a different row of , then .    If two different rows (or columns) of are identical, then . This follows from (3).        Elementary Column Operations  An analogous theorem holds for elementary column operations. If is a matrix, then an elementary column operation on is simply the corresponding elementary row operation performed on the transpose of , .  For instance, with as in , exchanging rows and of gives with ; correspondingly, exchanging columns and of gives with .    Computing a Determinant by Row Reduction   Let . Without using the cofactor expansion, find .    Reduce to triangular form ( ), tracking the effect of each operation ( ):   The first step was an interchange, so it flipped the sign; the remaining steps added multiples of one row to another, which changes nothing. Hence      Determinant of a Scalar Multiple   If is an matrix and is any scalar, then     Multiplying by multiplies every one of the rows by . Applying part (2) of once per row produces a factor of each time.     Scaling a Matrix   Suppose is a matrix with . What is ?    Every entry of gets multiplied by : so     "
},
{
  "id": "eg-row-ops-on-determinant",
  "level": "2",
  "url": "sec-determinants-row-operations.html#eg-row-ops-on-determinant",
  "type": "Example",
  "number": "6.10",
  "title": "How Do Elementary Row Operations Affect Determinants?",
  "body": " How Do Elementary Row Operations Affect Determinants?   Let . Computing by cofactor expansion ( ) along row (or column) yields   Suppose , , and are obtained from by interchanging rows and , multiplying row by , and adding twice row to row , respectively, i.e., How do elementary operations affect the determinant?       So interchanging rows flipped the sign, scaling a row scaled the determinant, and adding a multiple of one row to another left it alone.   "
},
{
  "id": "thm-row-ops-determinant",
  "level": "2",
  "url": "sec-determinants-row-operations.html#thm-row-ops-determinant",
  "type": "Theorem",
  "number": "6.11",
  "title": "Row Operations and Determinants.",
  "body": " Row Operations and Determinants   Let be an matrix.     If is obtained from by exchanging two different rows of , then .    If is obtained from by multiplying a row of by a scalar , then .    If is obtained from by adding times one row of to a different row of , then .    If two different rows (or columns) of are identical, then . This follows from (3).      "
},
{
  "id": "rem-column-operations",
  "level": "2",
  "url": "sec-determinants-row-operations.html#rem-column-operations",
  "type": "Remark",
  "number": "6.12",
  "title": "Elementary Column Operations.",
  "body": " Elementary Column Operations  An analogous theorem holds for elementary column operations. If is a matrix, then an elementary column operation on is simply the corresponding elementary row operation performed on the transpose of , .  For instance, with as in , exchanging rows and of gives with ; correspondingly, exchanging columns and of gives with .  "
},
{
  "id": "eg-det-by-row-reduction",
  "level": "2",
  "url": "sec-determinants-row-operations.html#eg-det-by-row-reduction",
  "type": "Example",
  "number": "6.13",
  "title": "Computing a Determinant by Row Reduction.",
  "body": " Computing a Determinant by Row Reduction   Let . Without using the cofactor expansion, find .    Reduce to triangular form ( ), tracking the effect of each operation ( ):   The first step was an interchange, so it flipped the sign; the remaining steps added multiples of one row to another, which changes nothing. Hence    "
},
{
  "id": "thm-det-scalar-multiple",
  "level": "2",
  "url": "sec-determinants-row-operations.html#thm-det-scalar-multiple",
  "type": "Theorem",
  "number": "6.14",
  "title": "Determinant of a Scalar Multiple.",
  "body": " Determinant of a Scalar Multiple   If is an matrix and is any scalar, then     Multiplying by multiplies every one of the rows by . Applying part (2) of once per row produces a factor of each time.   "
},
{
  "id": "eg-det-scalar-multiple",
  "level": "2",
  "url": "sec-determinants-row-operations.html#eg-det-scalar-multiple",
  "type": "Example",
  "number": "6.15",
  "title": "Scaling a <span class=\"process-math\">\\(3 \\times 3\\)<\/span> Matrix.",
  "body": " Scaling a Matrix   Suppose is a matrix with . What is ?    Every entry of gets multiplied by : so    "
},
{
  "id": "sec-determinants-inverses-products",
  "level": "1",
  "url": "sec-determinants-inverses-products.html",
  "type": "Section",
  "number": "6.3",
  "title": "Determinants of Inverses, Products, and Transposes",
  "body": " Determinants of Inverses, Products, and Transposes   The Determinant Detects Invertibility   Invertibility and the Determinant   An matrix is invertible (Statement 1) if and only if (Statement 2). In this case,      Statement 1 Statement 2. If is invertible, then we know that can be carried to by elementary operations ( ). We also know that elementary operations are reversible ( ). Hence can be obtained from by performing a sequence of elementary operations. By , each such operation multiplies the determinant by a nonzero factor, so we conclude that , where and .   Statement 2 Statement 1. We show that if Statement 1 is NOT true, then Statement 2 is NOT true. If is not invertible, then must have fewer than pivot positions ( ). This means the reduced row-echelon matrix will have at least one zero on its main diagonal, and since that matrix is upper triangular, its determinant is the product of the entries on the main diagonal ( ), which is . Each elementary row operation multiplies the determinant by a nonzero factor ( ), so is a nonzero multiple of the determinant of the reduced matrix, and hence .  The fact that is shown in , after we discuss .     True or False?   If and are two square matrices and is not invertible, then is not invertible.     True. We show the contrapositive: if is invertible, then is invertible. Note that if is invertible, then there exists a matrix such that , which means . By condition (8) of , is invertible with .      The Determinant of a Product   True or False?   For any elementary matrix and square matrix , we have      True. We check the three types of elementary matrix in turn, using (left multiplication by performs the corresponding row operation) together with .   (I) If represents exchange of two rows, then . Also, , since the product is equivalent to exchange of two rows. Hence .   (II) If represents the multiplication of the th row by a constant , then and .   (III) If represents adding times row to row , then and .     Determinant of a Product   Let and be matrices. Then      Case (I): is not invertible. If is not invertible, then ( ). Also, if is not invertible, then is not invertible by , and so . Hence, in this case, .   Case (II): is invertible. Hence can be written as a product of elementary matrices, as in , and . Next, we can use repeatedly to write   Now run the same identity backwards to reassemble :      Determinant of an Inverse   If is invertible, then .    Since , then by  hence      Determinant of a Transpose   If is an matrix, then the determinant of its transpose is given by       Putting the Rules Together   A Determinant of a Complicated Product   Suppose , and are matrices with , , and . Find .       Note where each rule was used: the factor comes from with ; the product splits by ; the reciprocals come from ; and by .     Determinants Without the Entries   A matrix has rows , and . Its entries are not given. Answer each part, then select Check Me to see feedback. You can change an answer and check again.     The determinant of is . The matrix with rows has determinant .        Yes: has each of its three rows doubled, so ( ).       Doubling one row doubles the determinant. In all three rows are doubled; see .       How many rows of are multiplied by to make ? Each one contributes a factor of , by part (2) of .         Yes: adding times row to row is a single row operation of the kind that leaves the determinant unchanged, by part (3) of .       No row of the matrix is scaled here. The multiplies on its way into row , and row itself stays . Which part of applies?       Which single row operation turns into this matrix, and what does say it does to the determinant?         Now change all three rows at once. The matrix with rows has determinant . The matrix with rows has determinant .        Yes. Work back toward one operation at a time: subtract row from row , then add row to row . Row is now . Factor out the . Then subtracting row from row , and row from row , brings back . So the determinant is . The factor is the determinant that appeared in .       These are not three row operations done one after another. Part (3) of adds a multiple of a row of the current matrix. Once row has become , the vector is no longer a row, so row cannot become in one step.       Work from the new matrix back toward one row operation at a time, and keep track of every factor. Start by subtracting row from row .         Yes. The three new rows add up to the zero vector, so adding rows and to row leaves a row of zeros, and the determinant is . By , the new matrix is not invertible, although is.       As with the sums, these are not three row operations done one after another, so the determinant need not stay at . Add the three new rows together. What do you get?       Add the three new rows together. What does the result tell you about the matrix?         Knowing only that , we can conclude that .    False. The determinant of a sum is not the sum of the determinants. In fact does not determine at all. Let have on its main diagonal and zeros elsewhere. By , and . If the diagonal entries are instead, then again, but .      "
},
{
  "id": "thm-det-nonzero-iff-invertible",
  "level": "2",
  "url": "sec-determinants-inverses-products.html#thm-det-nonzero-iff-invertible",
  "type": "Theorem",
  "number": "6.16",
  "title": "Invertibility and the Determinant.",
  "body": " Invertibility and the Determinant   An matrix is invertible (Statement 1) if and only if (Statement 2). In this case,      Statement 1 Statement 2. If is invertible, then we know that can be carried to by elementary operations ( ). We also know that elementary operations are reversible ( ). Hence can be obtained from by performing a sequence of elementary operations. By , each such operation multiplies the determinant by a nonzero factor, so we conclude that , where and .   Statement 2 Statement 1. We show that if Statement 1 is NOT true, then Statement 2 is NOT true. If is not invertible, then must have fewer than pivot positions ( ). This means the reduced row-echelon matrix will have at least one zero on its main diagonal, and since that matrix is upper triangular, its determinant is the product of the entries on the main diagonal ( ), which is . Each elementary row operation multiplies the determinant by a nonzero factor ( ), so is a nonzero multiple of the determinant of the reduced matrix, and hence .  The fact that is shown in , after we discuss .   "
},
{
  "id": "eg-noninvertible-product",
  "level": "2",
  "url": "sec-determinants-inverses-products.html#eg-noninvertible-product",
  "type": "Example",
  "number": "6.17",
  "title": "True or False?",
  "body": " True or False?   If and are two square matrices and is not invertible, then is not invertible.     True. We show the contrapositive: if is invertible, then is invertible. Note that if is invertible, then there exists a matrix such that , which means . By condition (8) of , is invertible with .   "
},
{
  "id": "eg-det-elementary-product",
  "level": "2",
  "url": "sec-determinants-inverses-products.html#eg-det-elementary-product",
  "type": "Example",
  "number": "6.18",
  "title": "True or False?",
  "body": " True or False?   For any elementary matrix and square matrix , we have      True. We check the three types of elementary matrix in turn, using (left multiplication by performs the corresponding row operation) together with .   (I) If represents exchange of two rows, then . Also, , since the product is equivalent to exchange of two rows. Hence .   (II) If represents the multiplication of the th row by a constant , then and .   (III) If represents adding times row to row , then and .   "
},
{
  "id": "thm-det-product",
  "level": "2",
  "url": "sec-determinants-inverses-products.html#thm-det-product",
  "type": "Theorem",
  "number": "6.19",
  "title": "Determinant of a Product.",
  "body": " Determinant of a Product   Let and be matrices. Then      Case (I): is not invertible. If is not invertible, then ( ). Also, if is not invertible, then is not invertible by , and so . Hence, in this case, .   Case (II): is invertible. Hence can be written as a product of elementary matrices, as in , and . Next, we can use repeatedly to write   Now run the same identity backwards to reassemble :    "
},
{
  "id": "cor-det-inverse",
  "level": "2",
  "url": "sec-determinants-inverses-products.html#cor-det-inverse",
  "type": "Corollary",
  "number": "6.20",
  "title": "Determinant of an Inverse.",
  "body": " Determinant of an Inverse   If is invertible, then .    Since , then by  hence    "
},
{
  "id": "thm-det-transpose",
  "level": "2",
  "url": "sec-determinants-inverses-products.html#thm-det-transpose",
  "type": "Theorem",
  "number": "6.21",
  "title": "Determinant of a Transpose.",
  "body": " Determinant of a Transpose   If is an matrix, then the determinant of its transpose is given by    "
},
{
  "id": "eg-det-big-expression",
  "level": "2",
  "url": "sec-determinants-inverses-products.html#eg-det-big-expression",
  "type": "Example",
  "number": "6.22",
  "title": "A Determinant of a Complicated Product.",
  "body": " A Determinant of a Complicated Product   Suppose , and are matrices with , , and . Find .       Note where each rule was used: the factor comes from with ; the product splits by ; the reciprocals come from ; and by .   "
},
{
  "id": "ck-det-without-entries",
  "level": "2",
  "url": "sec-determinants-inverses-products.html#ck-det-without-entries",
  "type": "Checkpoint",
  "number": "6.23",
  "title": "Determinants Without the Entries.",
  "body": " Determinants Without the Entries   A matrix has rows , and . Its entries are not given. Answer each part, then select Check Me to see feedback. You can change an answer and check again.     The determinant of is . The matrix with rows has determinant .        Yes: has each of its three rows doubled, so ( ).       Doubling one row doubles the determinant. In all three rows are doubled; see .       How many rows of are multiplied by to make ? Each one contributes a factor of , by part (2) of .         Yes: adding times row to row is a single row operation of the kind that leaves the determinant unchanged, by part (3) of .       No row of the matrix is scaled here. The multiplies on its way into row , and row itself stays . Which part of applies?       Which single row operation turns into this matrix, and what does say it does to the determinant?         Now change all three rows at once. The matrix with rows has determinant . The matrix with rows has determinant .        Yes. Work back toward one operation at a time: subtract row from row , then add row to row . Row is now . Factor out the . Then subtracting row from row , and row from row , brings back . So the determinant is . The factor is the determinant that appeared in .       These are not three row operations done one after another. Part (3) of adds a multiple of a row of the current matrix. Once row has become , the vector is no longer a row, so row cannot become in one step.       Work from the new matrix back toward one row operation at a time, and keep track of every factor. Start by subtracting row from row .         Yes. The three new rows add up to the zero vector, so adding rows and to row leaves a row of zeros, and the determinant is . By , the new matrix is not invertible, although is.       As with the sums, these are not three row operations done one after another, so the determinant need not stay at . Add the three new rows together. What do you get?       Add the three new rows together. What does the result tell you about the matrix?         Knowing only that , we can conclude that .    False. The determinant of a sum is not the sum of the determinants. In fact does not determine at all. Let have on its main diagonal and zeros elsewhere. By , and . If the diagonal entries are instead, then again, but .    "
},
{
  "id": "sec-determinant-volume",
  "level": "1",
  "url": "sec-determinant-volume.html",
  "type": "Section",
  "number": "6.4",
  "title": "An Application: The Determinant as Volume",
  "body": " An Application: The Determinant as Volume   When we first met the determinant, in , we mentioned that for a matrix, is the area of the parallelogram spanned by the columns of . In this section we prove the three-dimensional version of that statement: the volume of the slanted box spanned by three vectors in is the absolute value of a determinant. We then draw a striking consequence for the linear transformation : it scales the volume of every box by the same factor  a number that calculus calls the Jacobian determinant of . We begin in two dimensions, with the picture from calculus that explains why anyone would want such a scaling factor in the first place.    Motivation: Rectangles into Parallelograms  Consider a transformation not necessarily linear that carries the Cartesian -plane to the -plane, where and are differentiable functions of and . Under such a map, straight lines generally bend: for instance, , sends the vertical and horizontal grid lines of the -plane to two families of parabolas in the -plane. A small rectangle of the grid is therefore carried to a small curved patch but only slightly curved, and here is the key idea: locally, the image of a rectangle is approximately a parallelogram .  To see why, take the rectangle with corner and side lengths and . Its corner is sent to . Where do the two adjacent corners go? By the linear approximation of calculus, applied to each of and (all partial derivatives evaluated at ), In the -plane, then, the two edges of leaving the corner are carried, approximately, onto the two vectors based at , and the curved image patch is approximately the parallelogram they span.   A small rectangle in the -plane, with corner and sides , , and its image under a transformation into the -plane. The true image is the region bounded by the deep wine curves; for a small rectangle it is approximately the shaded parallelogram spanned by the vectors and built from the partial derivatives of and .           x  y     \\Delta x  \\Delta y  R     (x_0,y_0)      T       u  v                \\vec{a}     \\vec{b}     T(x_0,y_0)                            Now compare areas. For this we need one fact of plane geometry, and we can establish it on the spot: the parallelogram spanned by and has area  and the number inside the absolute value is exactly the determinant . We may assume that the angle between and is at most . If it is larger, replace with : this only shifts the parallelogram, and it changes only the sign of . To see it, look at : for the pictured configuration, enclose the parallelogram in the rectangle with sides and , and subtract the six pieces that surround it two right triangles with legs , two right triangles with legs , and two rectangles: Any other configuration can be brought to the pictured one by reflecting the plane or by exchanging the names of the two vectors, and these moves change at most the sign of , never the area which is exactly why the absolute value appears.   Why the area is . The parallelogram spanned by and sits inside the rectangle. The grey complement consists of two right triangles with legs , two right triangles with legs , and two rectangles; subtracting them from the big rectangle leaves .                  \\vec{a}     \\vec{b}        a_1  b_1    a_2  b_2                     Applying this fact to our two edge vectors, where the last step factors out of the first column and out of the second visible directly in the formula , since each term contains one entry from each column. Since is the area of the rectangle , the determinant in the middle the Jacobian determinant of the transformation, often written  is precisely the local area-magnification factor:   One more observation ties this to linear algebra. Collect the four partial derivatives into the Jacobian matrix  evaluated at . The two approximations above are exactly the statement and the linear transformation with matrix carries the edge vectors and of the rectangle exactly onto and ; the term merely translates the result into place. So the two approximations are one and the same: replacing the curved image patch by a parallelogram amounts to replacing , near the point, by a linear transformation  and the determinant of that linear transformation measures how areas scale.   Cartesian to Polar Coordinates   The most familiar instance of this picture is the change between polar and Cartesian coordinates. Here the roles of the variables are played by as input and as output: Find the Jacobian determinant of and interpret it geometrically.    Collecting the four partial derivatives into the Jacobian matrix, so By the discussion above, a small rectangle with corner is therefore carried to a patch of area approximately  the area element of double integrals in polar coordinates.  Here the geometry can be checked by hand, because we know exactly what the image patch is: the polar rectangle between the circles of radii and and the rays at angles and ( ). The two edge vectors of the approximating parallelogram are   times the first column of and times the second. They are perpendicular, with lengths (the radial thickness) and (the arc length), so the parallelogram is an honest rectangle of area , in agreement with the Jacobian. In fact, for this map the exact area of the patch is elementary: which is the Jacobian's answer plus an error that is negligible when is small a concrete measure of the word approximately .   The polar coordinate map carries a rectangle to the polar rectangle (deep wine) between two circles and two rays. The approximating parallelogram (shaded) has perpendicular edges , of length , and , of length , so its area is  the Jacobian determinant at work.           r  \\theta     \\Delta r  \\Delta\\theta     (r_0,\\theta_0)      T       x  y            r_0  \\Delta\\theta           \\vec{a}     \\vec{b}                                This is why the question how does a linear transformation scale area and volume? deserves an exact answer. The rest of this section gives one in : for a genuinely linear map there is no approximation at all, and the scaling factor is exactly the absolute determinant. The first job is to build the three-dimensional analogue of the little area formula we just proved that is what the cross product is for.    Two Tools: the Dot Product and the Cross Product   Dot Product, Length, and Angle   For and in , the dot product and the length (or norm) are and the angle between two nonzero vectors is determined by .     Cross Product   The cross product of is the vector      A Way to Remember the Cross Product  There is no need to memorize the entries: they are exactly the three cofactors from . Symbolically, expanding along the first row, where are the standard basis vectors.   The cross product packages two geometric facts, both provable by direct computation with the formulas above.   Length of the Cross Product is an Area   For all , and consequently the parallelogram with edges , has area .    Expanding both sides in coordinates, and multiplying out the right-hand side, the terms cancel and the cross terms regroup as  an algebraic identity checked by direct expansion. Then, using , and both sides are nonnegative, so , which is base times height for the parallelogram.     The Cross Product is Perpendicular to Both Factors    and . Hence, when , the vector is perpendicular to the entire plane .    Direct computation: after cancellation in pairs, and symmetrically for . Any vector of the plane has the form , and .     The Scalar Triple Product is a Determinant   For ,     Expanding the dot product, and comparing with the cofactor expansion of along its third column ( ): the three minors of the columns are exactly the parenthesized factors, with matching signs. The two expressions agree term by term.      The Volume of a Parallelepiped   Parallelepiped   Given , the parallelepiped they span is the slanted box with one corner at the origin and edges , , . Its volume is base times height : taking the parallelogram with edges as the base, where is the perpendicular distance from the tip of to the plane of the base.     Volume Equals the Absolute Determinant        Assume first that the base is honest, so . By , points along the perpendicular to the base plane. If is the angle between and , then the height of the box is the leg of a right triangle with hypotenuse : Therefore, by and ,   If instead , then by , so and are parallel (or one is ), the box is flat, and . Consistently, the matrix has linearly dependent columns and its determinant is ( and ). The theorem holds in all cases.     The theorem, live. The parallelepiped spanned by (olive green), (deep wine) and (mustard), with the base parallelogram shaded, the normal in grey, and the dashed height drop from the tip of to the base plane. The readout shows base area , height , the determinant, and the volume. Drag the heads of the three vectors and watch hold; slide into the base plane and the volume dies to zero exactly as the determinant does. Drag the background to rotate.     Why the Determinant Had to Appear  Consider the signed volume as a function of the three edges. It is:   linear in each edge separately, by linearity of the dot and cross products in each argument;    alternating if two edges coincide, the box is flat and ;    normalized the unit cube gives .   The determinant is the unique function of the columns with these three properties, so signed volume is the determinant, and unsigned volume is . Property (II) also explains shear invariance: , so sliding the top face parallel to the base changes neither the base nor the height. This is the geometric face of : adding a multiple of one column to another does not change the determinant.     The Jacobian Determinant of a Linear Map  Let be the linear transformation with . Its component functions are In the language of multivariable calculus: the matrix of partial derivatives of  its Jacobian matrix  is the constant matrix at every point, and the Jacobian determinant of is the constant . A linear map is its own linear approximation everywhere. The next lemma says exactly what this number does.   How Transforms Parallelepipeds    maps onto , and     By linearity ( ), with the same coefficients : the image of a parallelepiped under a linear map is again a parallelepiped, spanned by the images of its edges.  Now let . The edge matrix of the image is . By and the product rule for determinants ( ), The entire geometric content is carried by one algebraic identity: .    Notice what the lemma says: the factor does not depend on . Whatever box we feed in long, thin, tilted its volume comes out multiplied by the same number. The absolute Jacobian determinant is the volume-magnification factor of : And if , the columns of are dependent ( and ), every image box lies in a plane (or a line) through the origin, and every image volume is zero the formula holds trivially.   Watch act as a volume factor for . The slider morphs the identity into through : the dashed unit cube is carried to the olive green parallelepiped with edges , , , while the readout tracks  the volume of the image box growing from to . Drag the picture to rotate.     Connection to Change of Variables  This is the linear heart of the change-of-variables formula for triple integrals. A differentiable map is approximately linear near each point, , so a tiny box of volume at is carried to (approximately) a tiny parallelepiped of volume . Summing over a fine grid and passing to the limit gives the formula from multivariable calculus, which holds when is one-to-one on , The absolute Jacobian determinant is the local volume-magnification factor constant, and equal to , when is linear.    A Volume Factor of Six   Let Find the image of the unit cube under and verify that its volume is .    Expanding along the third row (or the third column), .  The unit cube is , so by its image is the parallelepiped with edges  the columns of . Its volume is the absolute scalar triple product: The unit cube has volume , and its image has volume . This is the transformation animated in .     "
},
{
  "id": "sec-determinant-volume-2-1",
  "level": "2",
  "url": "sec-determinant-volume.html#sec-determinant-volume-2-1",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Jacobian determinant "
},
{
  "id": "fig-jacobian-2d-map",
  "level": "2",
  "url": "sec-determinant-volume.html#fig-jacobian-2d-map",
  "type": "Figure",
  "number": "6.24",
  "title": "",
  "body": " A small rectangle in the -plane, with corner and sides , , and its image under a transformation into the -plane. The true image is the region bounded by the deep wine curves; for a small rectangle it is approximately the shaded parallelogram spanned by the vectors and built from the partial derivatives of and .           x  y     \\Delta x  \\Delta y  R     (x_0,y_0)      T       u  v                \\vec{a}     \\vec{b}     T(x_0,y_0)                           "
},
{
  "id": "fig-parallelogram-area-proof",
  "level": "2",
  "url": "sec-determinant-volume.html#fig-parallelogram-area-proof",
  "type": "Figure",
  "number": "6.25",
  "title": "",
  "body": " Why the area is . The parallelogram spanned by and sits inside the rectangle. The grey complement consists of two right triangles with legs , two right triangles with legs , and two rectangles; subtracting them from the big rectangle leaves .                  \\vec{a}     \\vec{b}        a_1  b_1    a_2  b_2                    "
},
{
  "id": "p-jacobian-determinant",
  "level": "2",
  "url": "sec-determinant-volume.html#p-jacobian-determinant",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Jacobian determinant "
},
{
  "id": "subsec-jacobian-2d-8",
  "level": "2",
  "url": "sec-determinant-volume.html#subsec-jacobian-2d-8",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Jacobian matrix "
},
{
  "id": "eg-polar-jacobian",
  "level": "2",
  "url": "sec-determinant-volume.html#eg-polar-jacobian",
  "type": "Example",
  "number": "6.26",
  "title": "Cartesian to Polar Coordinates.",
  "body": " Cartesian to Polar Coordinates   The most familiar instance of this picture is the change between polar and Cartesian coordinates. Here the roles of the variables are played by as input and as output: Find the Jacobian determinant of and interpret it geometrically.    Collecting the four partial derivatives into the Jacobian matrix, so By the discussion above, a small rectangle with corner is therefore carried to a patch of area approximately  the area element of double integrals in polar coordinates.  Here the geometry can be checked by hand, because we know exactly what the image patch is: the polar rectangle between the circles of radii and and the rays at angles and ( ). The two edge vectors of the approximating parallelogram are   times the first column of and times the second. They are perpendicular, with lengths (the radial thickness) and (the arc length), so the parallelogram is an honest rectangle of area , in agreement with the Jacobian. In fact, for this map the exact area of the patch is elementary: which is the Jacobian's answer plus an error that is negligible when is small a concrete measure of the word approximately .   The polar coordinate map carries a rectangle to the polar rectangle (deep wine) between two circles and two rays. The approximating parallelogram (shaded) has perpendicular edges , of length , and , of length , so its area is  the Jacobian determinant at work.           r  \\theta     \\Delta r  \\Delta\\theta     (r_0,\\theta_0)      T       x  y            r_0  \\Delta\\theta           \\vec{a}     \\vec{b}                               "
},
{
  "id": "def-dot-product",
  "level": "2",
  "url": "sec-determinant-volume.html#def-dot-product",
  "type": "Definition",
  "number": "6.28",
  "title": "Dot Product, Length, and Angle.",
  "body": " Dot Product, Length, and Angle   For and in , the dot product and the length (or norm) are and the angle between two nonzero vectors is determined by .   "
},
{
  "id": "def-cross-product",
  "level": "2",
  "url": "sec-determinant-volume.html#def-cross-product",
  "type": "Definition",
  "number": "6.29",
  "title": "Cross Product.",
  "body": " Cross Product   The cross product of is the vector    "
},
{
  "id": "rem-cross-mnemonic",
  "level": "2",
  "url": "sec-determinant-volume.html#rem-cross-mnemonic",
  "type": "Remark",
  "number": "6.30",
  "title": "A Way to Remember the Cross Product.",
  "body": " A Way to Remember the Cross Product  There is no need to memorize the entries: they are exactly the three cofactors from . Symbolically, expanding along the first row, where are the standard basis vectors.  "
},
{
  "id": "lem-cross-area",
  "level": "2",
  "url": "sec-determinant-volume.html#lem-cross-area",
  "type": "Lemma",
  "number": "6.31",
  "title": "Length of the Cross Product is an Area.",
  "body": " Length of the Cross Product is an Area   For all , and consequently the parallelogram with edges , has area .    Expanding both sides in coordinates, and multiplying out the right-hand side, the terms cancel and the cross terms regroup as  an algebraic identity checked by direct expansion. Then, using , and both sides are nonnegative, so , which is base times height for the parallelogram.   "
},
{
  "id": "lem-cross-orthogonal",
  "level": "2",
  "url": "sec-determinant-volume.html#lem-cross-orthogonal",
  "type": "Lemma",
  "number": "6.32",
  "title": "The Cross Product is Perpendicular to Both Factors.",
  "body": " The Cross Product is Perpendicular to Both Factors    and . Hence, when , the vector is perpendicular to the entire plane .    Direct computation: after cancellation in pairs, and symmetrically for . Any vector of the plane has the form , and .   "
},
{
  "id": "lem-triple-product",
  "level": "2",
  "url": "sec-determinant-volume.html#lem-triple-product",
  "type": "Lemma",
  "number": "6.33",
  "title": "The Scalar Triple Product is a Determinant.",
  "body": " The Scalar Triple Product is a Determinant   For ,     Expanding the dot product, and comparing with the cofactor expansion of along its third column ( ): the three minors of the columns are exactly the parenthesized factors, with matching signs. The two expressions agree term by term.   "
},
{
  "id": "def-parallelepiped",
  "level": "2",
  "url": "sec-determinant-volume.html#def-parallelepiped",
  "type": "Definition",
  "number": "6.34",
  "title": "Parallelepiped.",
  "body": " Parallelepiped   Given , the parallelepiped they span is the slanted box with one corner at the origin and edges , , . Its volume is base times height : taking the parallelogram with edges as the base, where is the perpendicular distance from the tip of to the plane of the base.   "
},
{
  "id": "thm-volume-det",
  "level": "2",
  "url": "sec-determinant-volume.html#thm-volume-det",
  "type": "Theorem",
  "number": "6.35",
  "title": "Volume Equals the Absolute Determinant.",
  "body": " Volume Equals the Absolute Determinant        Assume first that the base is honest, so . By , points along the perpendicular to the base plane. If is the angle between and , then the height of the box is the leg of a right triangle with hypotenuse : Therefore, by and ,   If instead , then by , so and are parallel (or one is ), the box is flat, and . Consistently, the matrix has linearly dependent columns and its determinant is ( and ). The theorem holds in all cases.   "
},
{
  "id": "fig-parallelepiped-volume",
  "level": "2",
  "url": "sec-determinant-volume.html#fig-parallelepiped-volume",
  "type": "Figure",
  "number": "6.36",
  "title": "",
  "body": " The theorem, live. The parallelepiped spanned by (olive green), (deep wine) and (mustard), with the base parallelogram shaded, the normal in grey, and the dashed height drop from the tip of to the base plane. The readout shows base area , height , the determinant, and the volume. Drag the heads of the three vectors and watch hold; slide into the base plane and the volume dies to zero exactly as the determinant does. Drag the background to rotate.   "
},
{
  "id": "rem-why-det",
  "level": "2",
  "url": "sec-determinant-volume.html#rem-why-det",
  "type": "Remark",
  "number": "6.37",
  "title": "Why the Determinant Had to Appear.",
  "body": " Why the Determinant Had to Appear  Consider the signed volume as a function of the three edges. It is:   linear in each edge separately, by linearity of the dot and cross products in each argument;    alternating if two edges coincide, the box is flat and ;    normalized the unit cube gives .   The determinant is the unique function of the columns with these three properties, so signed volume is the determinant, and unsigned volume is . Property (II) also explains shear invariance: , so sliding the top face parallel to the base changes neither the base nor the height. This is the geometric face of : adding a multiple of one column to another does not change the determinant.  "
},
{
  "id": "p-linear-jacobian",
  "level": "2",
  "url": "sec-determinant-volume.html#p-linear-jacobian",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Jacobian matrix Jacobian determinant "
},
{
  "id": "lem-image-parallelepiped",
  "level": "2",
  "url": "sec-determinant-volume.html#lem-image-parallelepiped",
  "type": "Lemma",
  "number": "6.38",
  "title": "How <span class=\"process-math\">\\(T\\)<\/span> Transforms Parallelepipeds.",
  "body": " How Transforms Parallelepipeds    maps onto , and     By linearity ( ), with the same coefficients : the image of a parallelepiped under a linear map is again a parallelepiped, spanned by the images of its edges.  Now let . The edge matrix of the image is . By and the product rule for determinants ( ), The entire geometric content is carried by one algebraic identity: .   "
},
{
  "id": "fig-jacobian-volume",
  "level": "2",
  "url": "sec-determinant-volume.html#fig-jacobian-volume",
  "type": "Figure",
  "number": "6.39",
  "title": "",
  "body": " Watch act as a volume factor for . The slider morphs the identity into through : the dashed unit cube is carried to the olive green parallelepiped with edges , , , while the readout tracks  the volume of the image box growing from to . Drag the picture to rotate.   "
},
{
  "id": "rem-change-of-variables",
  "level": "2",
  "url": "sec-determinant-volume.html#rem-change-of-variables",
  "type": "Remark",
  "number": "6.40",
  "title": "Connection to Change of Variables.",
  "body": " Connection to Change of Variables  This is the linear heart of the change-of-variables formula for triple integrals. A differentiable map is approximately linear near each point, , so a tiny box of volume at is carried to (approximately) a tiny parallelepiped of volume . Summing over a fine grid and passing to the limit gives the formula from multivariable calculus, which holds when is one-to-one on , The absolute Jacobian determinant is the local volume-magnification factor constant, and equal to , when is linear.  "
},
{
  "id": "eg-volume-scaling",
  "level": "2",
  "url": "sec-determinant-volume.html#eg-volume-scaling",
  "type": "Example",
  "number": "6.41",
  "title": "A Volume Factor of Six.",
  "body": " A Volume Factor of Six   Let Find the image of the unit cube under and verify that its volume is .    Expanding along the third row (or the third column), .  The unit cube is , so by its image is the parallelepiped with edges  the columns of . Its volume is the absolute scalar triple product: The unit cube has volume , and its image has volume . This is the transformation animated in .   "
},
{
  "id": "sec-vector-spaces",
  "level": "1",
  "url": "sec-vector-spaces.html",
  "type": "Section",
  "number": "7.1",
  "title": "Vector Spaces",
  "body": " Vector Spaces   Everything we proved about used only a short list of properties of addition and scalar multiplication ( and ). Taking that list as the definition frees us from columns of numbers: polynomials and matrices satisfy the same axioms, and so everything we know applies to them too.    Vector Space   A vector space  is a set of vectors with two operations defined, addition and scalar multiplication, which satisfy the following axioms for all , , and and for all .    .  .   There exists such that .    There exists such that .     .   .  .  .  .  .       The Vector Space of Polynomials   Let be the set of all polynomials of at most degree as well as the zero polynomial. Define addition to be the standard addition of polynomials, and scalar multiplication the usual multiplication of a polynomial by a number. Show that is a vector space.    We can write explicitly as Let and be two polynomials of at most degree , and let .   (I) Closure under addition.  since the sum is again a polynomial of degree at most .   (II) Commutativity.  , since addition of the coefficients is commutative.   (III) Additive identity. The zero polynomial for all is in , and    (IV) Additive inverse. Let . Then    (V) Associativity follows in the same way, one coefficient at a time.   (VI) Closure under scalar multiplication.     (VII) (X) are verified the same way. For instance, and .  Since the above axioms hold, we know that as described above is a vector space.     The Vector Space of Matrices   Let be the set of all matrices. Is a vector space?    Yes. Let , and let and .      (I)  , since the sum of two matrices is again .     (II), (III), (IV), and (V) follow from , the properties of matrix addition.     (VI)  .     (VII), (VIII), (IX), and (X) follow from , the properties of scalar multiplication for matrices.        The Payoff of Abstraction  Notice how little work the second example took. Once the axioms are isolated, a familiar theorem about matrices is the verification. This is the payoff of abstraction: results proved from the axioms alone hold in every vector space at once.   "
},
{
  "id": "def-vector-space",
  "level": "2",
  "url": "sec-vector-spaces.html#def-vector-space",
  "type": "Definition",
  "number": "7.1",
  "title": "Vector Space.",
  "body": " Vector Space   A vector space  is a set of vectors with two operations defined, addition and scalar multiplication, which satisfy the following axioms for all , , and and for all .    .  .   There exists such that .    There exists such that .     .   .  .  .  .  .     "
},
{
  "id": "eg-p2-vector-space",
  "level": "2",
  "url": "sec-vector-spaces.html#eg-p2-vector-space",
  "type": "Example",
  "number": "7.2",
  "title": "The Vector Space of Polynomials <span class=\"process-math\">\\(\\mathbb{P}_2\\)<\/span>.",
  "body": " The Vector Space of Polynomials   Let be the set of all polynomials of at most degree as well as the zero polynomial. Define addition to be the standard addition of polynomials, and scalar multiplication the usual multiplication of a polynomial by a number. Show that is a vector space.    We can write explicitly as Let and be two polynomials of at most degree , and let .   (I) Closure under addition.  since the sum is again a polynomial of degree at most .   (II) Commutativity.  , since addition of the coefficients is commutative.   (III) Additive identity. The zero polynomial for all is in , and    (IV) Additive inverse. Let . Then    (V) Associativity follows in the same way, one coefficient at a time.   (VI) Closure under scalar multiplication.     (VII) (X) are verified the same way. For instance, and .  Since the above axioms hold, we know that as described above is a vector space.   "
},
{
  "id": "eg-m22-vector-space",
  "level": "2",
  "url": "sec-vector-spaces.html#eg-m22-vector-space",
  "type": "Example",
  "number": "7.3",
  "title": "The Vector Space of <span class=\"process-math\">\\(2 \\times 2\\)<\/span> Matrices.",
  "body": " The Vector Space of Matrices   Let be the set of all matrices. Is a vector space?    Yes. Let , and let and .      (I)  , since the sum of two matrices is again .     (II), (III), (IV), and (V) follow from , the properties of matrix addition.     (VI)  .     (VII), (VIII), (IX), and (X) follow from , the properties of scalar multiplication for matrices.      "
},
{
  "id": "rem-why-abstract",
  "level": "2",
  "url": "sec-vector-spaces.html#rem-why-abstract",
  "type": "Remark",
  "number": "7.4",
  "title": "The Payoff of Abstraction.",
  "body": " The Payoff of Abstraction  Notice how little work the second example took. Once the axioms are isolated, a familiar theorem about matrices is the verification. This is the payoff of abstraction: results proved from the axioms alone hold in every vector space at once.  "
},
{
  "id": "sec-subspaces-of-vector-spaces",
  "level": "1",
  "url": "sec-subspaces-of-vector-spaces.html",
  "type": "Section",
  "number": "7.2",
  "title": "Subspaces and Bases in a Vector Space",
  "body": " Subspaces and Bases in a Vector Space   Subspace of a Vector Space   A subspace of a vector space is a subset that is itself a vector space ( ) under the operations defined on .     A Subspace of   Let be the set of all matrices. Previously, in , we showed that is a vector space. Is the following subset of a subspace?     Let , , and be in . Then, for the axioms of :   (I)  is also in , since .   (II)  .   (III)  and .   (IV)  and .   (V)  follows from the properties of matrix addition ( ).   (VI)  , hence . Then , since .  Similarly, you can check that (VII), (VIII), (IX), and (X) also hold ( ).     Question  Can you modify such that the new subset of is no longer a subspace?    Spans Are Subspaces   In a vector space, the span of any subset is a subspace.     The Standard Basis for   Consider the vector space of quadratic polynomials .     Show that is a basis for . ( is known as the standard basis for .)    Is the span of the set a subspace of ? If so, is a basis for this subspace?        (1) Note that any quadratic polynomial is a linear combination of , , and : Also, clearly none of the elements of the set can be written as a linear combination of the rest of the elements. Hence the set is linearly independent, which means it is a basis ( ) for .   (2) Yes, the set is a subset of and hence its span is a subspace of by .  Also, the set is a linearly independent set neither is a scalar multiple of the other, since only one of them involves  and hence it is a basis for this subspace.     Reminders  The definitions of subspace and basis for , which we met in , , and , carry over verbatim to a general vector space: replace collection of vectors in by subset of throughout. So do span ( ), linear independence ( ), and dimension ( ).   "
},
{
  "id": "def-general-subspace",
  "level": "2",
  "url": "sec-subspaces-of-vector-spaces.html#def-general-subspace",
  "type": "Definition",
  "number": "7.5",
  "title": "Subspace of a Vector Space.",
  "body": " Subspace of a Vector Space   A subspace of a vector space is a subset that is itself a vector space ( ) under the operations defined on .   "
},
{
  "id": "eg-ml-subspace",
  "level": "2",
  "url": "sec-subspaces-of-vector-spaces.html#eg-ml-subspace",
  "type": "Example",
  "number": "7.6",
  "title": "A Subspace of <span class=\"process-math\">\\(\\mathbb{M}_{22}\\)<\/span>.",
  "body": " A Subspace of   Let be the set of all matrices. Previously, in , we showed that is a vector space. Is the following subset of a subspace?     Let , , and be in . Then, for the axioms of :   (I)  is also in , since .   (II)  .   (III)  and .   (IV)  and .   (V)  follows from the properties of matrix addition ( ).   (VI)  , hence . Then , since .  Similarly, you can check that (VII), (VIII), (IX), and (X) also hold ( ).   "
},
{
  "id": "rem-modify-ml",
  "level": "2",
  "url": "sec-subspaces-of-vector-spaces.html#rem-modify-ml",
  "type": "Remark",
  "number": "7.7",
  "title": "Question.",
  "body": " Question  Can you modify such that the new subset of is no longer a subspace?  "
},
{
  "id": "thm-span-is-subspace",
  "level": "2",
  "url": "sec-subspaces-of-vector-spaces.html#thm-span-is-subspace",
  "type": "Theorem",
  "number": "7.8",
  "title": "Spans Are Subspaces.",
  "body": " Spans Are Subspaces   In a vector space, the span of any subset is a subspace.   "
},
{
  "id": "eg-basis-p2",
  "level": "2",
  "url": "sec-subspaces-of-vector-spaces.html#eg-basis-p2",
  "type": "Example",
  "number": "7.9",
  "title": "The Standard Basis for <span class=\"process-math\">\\(\\mathbb{P}_2\\)<\/span>.",
  "body": " The Standard Basis for   Consider the vector space of quadratic polynomials .     Show that is a basis for . ( is known as the standard basis for .)    Is the span of the set a subspace of ? If so, is a basis for this subspace?        (1) Note that any quadratic polynomial is a linear combination of , , and : Also, clearly none of the elements of the set can be written as a linear combination of the rest of the elements. Hence the set is linearly independent, which means it is a basis ( ) for .   (2) Yes, the set is a subset of and hence its span is a subspace of by .  Also, the set is a linearly independent set neither is a scalar multiple of the other, since only one of them involves  and hence it is a basis for this subspace.   "
},
{
  "id": "rem-subspace-reminders",
  "level": "2",
  "url": "sec-subspaces-of-vector-spaces.html#rem-subspace-reminders",
  "type": "Remark",
  "number": "7.10",
  "title": "Reminders.",
  "body": " Reminders  The definitions of subspace and basis for , which we met in , , and , carry over verbatim to a general vector space: replace collection of vectors in by subset of throughout. So do span ( ), linear independence ( ), and dimension ( ).  "
},
{
  "id": "sec-isomorphisms",
  "level": "1",
  "url": "sec-isomorphisms.html",
  "type": "Section",
  "number": "7.3",
  "title": "Linear Transformations and Isomorphisms",
  "body": " Linear Transformations and Isomorphisms   Linear Transformations between Vector Spaces   Linear Transformation of Vector Spaces   A linear transformation from a vector space to another vector space is a rule that assigns to each a unique vector and it preserves vector addition and scalar multiplication, as in .  Equivalently, for every and and , we have that is, preserves linear combinations.     The Derivative as a Linear Transformation   Let be the transformation that sends each polynomial to its derivative:     Show that is a linear transformation.   Find , , and , and use them to find .        (1) The derivative of a polynomial of degree at most is a polynomial of degree at most or the zero polynomial, so is again in . Let and be polynomials in , and let . By the sum rule and the constant multiple rule for derivatives, So preserves linear combinations, and by it is a linear transformation.   (2) On the standard basis of ( ), Since preserves linear combinations, which is the derivative of , as it should be. In the same way, the three values on the basis are enough to find of every polynomial in .      Isomorphisms   Isomorphism   A linear map is called an isomorphism if the following two conditions are satisfied.      is one to one, as in . That is, if , then .     is onto, as in . That is, if , there exists such that .     Two such spaces which have an isomorphism as described above are said to be isomorphic .     Why Isomorphic Spaces Count as the Same  We consider isomorphic spaces to be the same, because there is a one-to-one correspondence between their elements and the structure of the vector space operations is preserved through linearity.    and Are Isomorphic   Show that and are isomorphic.    We can find an isomorphism between these two spaces. Consider defined by Note that is linear, one-to-one, and onto.     A Transformation from to   Consider the transformation defined as      Using the standard basis for and , find the matrix of .   Is one-to-one?       (A) Write , so that . Then   Using the isomorphism between and that sends to ( ), the matrix of is and indeed    (B) No, by , since has non-trivial solutions:   For instance, so is NOT one-to-one.     "
},
{
  "id": "def-general-linear-transformation",
  "level": "2",
  "url": "sec-isomorphisms.html#def-general-linear-transformation",
  "type": "Definition",
  "number": "7.11",
  "title": "Linear Transformation of Vector Spaces.",
  "body": " Linear Transformation of Vector Spaces   A linear transformation from a vector space to another vector space is a rule that assigns to each a unique vector and it preserves vector addition and scalar multiplication, as in .  Equivalently, for every and and , we have that is, preserves linear combinations.   "
},
{
  "id": "eg-derivative-linear",
  "level": "2",
  "url": "sec-isomorphisms.html#eg-derivative-linear",
  "type": "Example",
  "number": "7.12",
  "title": "The Derivative as a Linear Transformation.",
  "body": " The Derivative as a Linear Transformation   Let be the transformation that sends each polynomial to its derivative:     Show that is a linear transformation.   Find , , and , and use them to find .        (1) The derivative of a polynomial of degree at most is a polynomial of degree at most or the zero polynomial, so is again in . Let and be polynomials in , and let . By the sum rule and the constant multiple rule for derivatives, So preserves linear combinations, and by it is a linear transformation.   (2) On the standard basis of ( ), Since preserves linear combinations, which is the derivative of , as it should be. In the same way, the three values on the basis are enough to find of every polynomial in .   "
},
{
  "id": "def-isomorphism",
  "level": "2",
  "url": "sec-isomorphisms.html#def-isomorphism",
  "type": "Definition",
  "number": "7.13",
  "title": "Isomorphism.",
  "body": " Isomorphism   A linear map is called an isomorphism if the following two conditions are satisfied.      is one to one, as in . That is, if , then .     is onto, as in . That is, if , there exists such that .     Two such spaces which have an isomorphism as described above are said to be isomorphic .   "
},
{
  "id": "rem-isomorphic-same",
  "level": "2",
  "url": "sec-isomorphisms.html#rem-isomorphic-same",
  "type": "Remark",
  "number": "7.14",
  "title": "Why Isomorphic Spaces Count as the Same.",
  "body": " Why Isomorphic Spaces Count as the Same  We consider isomorphic spaces to be the same, because there is a one-to-one correspondence between their elements and the structure of the vector space operations is preserved through linearity.  "
},
{
  "id": "eg-rn-isomorphic-pn",
  "level": "2",
  "url": "sec-isomorphisms.html#eg-rn-isomorphic-pn",
  "type": "Example",
  "number": "7.15",
  "title": "<span class=\"process-math\">\\(\\R^n\\)<\/span> and <span class=\"process-math\">\\(\\mathbb{P}_{n-1}\\)<\/span> Are Isomorphic.",
  "body": " and Are Isomorphic   Show that and are isomorphic.    We can find an isomorphism between these two spaces. Consider defined by Note that is linear, one-to-one, and onto.   "
},
{
  "id": "eg-p2-to-r2",
  "level": "2",
  "url": "sec-isomorphisms.html#eg-p2-to-r2",
  "type": "Example",
  "number": "7.16",
  "title": "A Transformation from <span class=\"process-math\">\\(\\mathbb{P}_2\\)<\/span> to <span class=\"process-math\">\\(\\R^2\\)<\/span>.",
  "body": " A Transformation from to   Consider the transformation defined as      Using the standard basis for and , find the matrix of .   Is one-to-one?       (A) Write , so that . Then   Using the isomorphism between and that sends to ( ), the matrix of is and indeed    (B) No, by , since has non-trivial solutions:   For instance, so is NOT one-to-one.   "
},
{
  "id": "sec-coordinates",
  "level": "1",
  "url": "sec-coordinates.html",
  "type": "Section",
  "number": "7.4",
  "title": "Coordinates and Change of Basis",
  "body": " Coordinates and Change of Basis   Coordinates Relative to a Basis   Coordinates Are Unique   Let be a basis for a vector space . Then for each , there exists a unique set of scalars such that      Coordinate Vector and Coordinate Mapping   The coordinates of relative to the basis are denoted by and the mapping is known as the coordinate mapping .     The Same Vector in Two Coordinate Systems   Let be the standard basis of and let be a second basis, related to the first by   A vector has . Find . Then write and in standard coordinates, and sketch the grid that rules on the plane.    A vector with , i.e., , has The vector has not moved; only the grid we measure it against has changed.  Solving the two relations above for and gives so rules the plane with a grid of parallelograms rather than squares.   The same vector measured against two different bases. Its coordinates change because the grid changes, not because the vector moves. In each panel the two scaled basis vectors are laid tip to tail, and is the diagonal of the parallelogram they span.    In : , so .                \\vec{e}_1  \\vec{e}_2  2\\vec{e}_2  \\vec{x}                  In : , so .                            \\vec{b}_1  \\vec{b}_2  \\tfrac{3}{2}\\vec{b}_1  2\\vec{b}_2  \\vec{x}                      Predict before playing. If the grid changes while the tip of stays fixed, must its coordinate pair stay the same?   Animate the two coordinate systems. The wine vector stays fixed while the standard grid changes into the grid for and . The olive and mustard contributions add head to tail to the same vector at every stage. Use Play, the endpoint buttons, or the slider to compare the two coordinate descriptions.   To keep a valid basis throughout the motion, at progress we use The determinant of these two columns is , so they are always independent ( and ). The changing coordinates are Indeed, their scaled arrows sum to At the end this reads : the new coordinates are , and the geometric vector has stayed in place.  What changed—the vector, its coordinates, or both?     A Vector in Cartesian and Polar Coordinates   Let . Represent in Cartesian and in polar coordinates, and decide which of the two descriptions is a coordinate vector in the sense of .     Cartesian coordinates. Relative to the standard basis , Cartesian coordinates are exactly coordinates relative to a basis.   Polar coordinates. The same vector is described by its length and its angle with the positive -axis: so that   Is the pair a coordinate vector relative to some basis? No. Coordinate mappings are linear, and is not: doubling the vector gives with polar data , whereas doubling the pair would give . The length doubles, but the angle does not. Polar coordinates are a genuinely nonlinear way of labeling the plane.     The Same Matrix in Two Coordinate Systems   Coordinates work in any vector space, not just in . In ( ), consider the matrix , the standard ordered basis and the ordered basis Find the two representations and .     Relative to . The entries of are its coordinates:    Relative to . First, is indeed a basis: setting a combination of its four matrices equal to the zero matrix and comparing the , , , and entries in that order forces every coefficient to vanish, so the set is linearly independent, and four independent vectors in the four-dimensional space form a basis. Now write Comparing entries: the entry gives , then the entry gives , so ; the entry gives , then the entry gives , so . Hence The same matrix, two coordinate vectors one for each choice of basis.     Coordinates Without the Vectors   A vector space has two ordered bases, and . We are not told what is or what these four vectors are, only how the two bases are related: Answer each part, then select Check Me to see feedback. You can change an answer and check again.     A vector has . Then the first entry of is and its second entry is .        Yes: .        is the weight on , not on . Start from and substitute the two relations.       That pairs the weights and with the two coefficients of the first relation. Each relation expands one basis vector, so substitute instead: , and collect the multiples of .       By , . Replace and using the relations and collect the multiples of .         Yes: the multiples of add up to , so .        is the weight on , not on . Start from and substitute the two relations.       That pairs the weights and with the two coefficients of the second relation. Each relation expands one basis vector, so substitute instead: , and collect the multiples of .       In , collect the multiples of .         A vector has . Then the first entry of is and its second entry is .        Yes. Write . Since and coordinates are unique ( ), and , so and .       That is the substitution of part (a) again: it gives the -coordinates of . Here the unknowns are the weights on and . Write and solve for and .        is the weight on , not on . Write , substitute the relations, and compare with .       Write , substitute the relations, and compare with . You get two equations for and .         Yes. As a check, .       That is the substitution of part (a) again. Here the unknowns are the weights on and : solve and .       From , solve and .         Which of these statements are true? Select all of them.            : true. The relation is exactly this statement.            : true, because . Relative to its own basis, a basis vector always has a coordinate vector of this kind, whatever the vector itself is.            : false. The vector whose -coordinates are and is . So , and both entries of are .      Some nonzero vector of has the same coordinate vector relative to as relative to .    The same coordinates in both bases: false. If has entries and , then , so has entries and . The two coordinate vectors agree only if and , which forces and then .         The Change of Basis Matrix   Change of Basis Matrix   Let and be two bases of a vector space . The change of basis matrix from to is the matrix whose columns are the coordinate vectors ( ) of the vectors of relative to .    The name says what the matrix is for: it changes the basis with respect to which a vector is written, from to .   Why the Change of Basis Matrix Works   Let and be two bases of a vector space . Then for every vector in ,     Taking coordinates respects sums and scalar multiples. Indeed, if and , then for every scalar . Since coordinates are unique ( ), this says that   Now let be a vector of , and let be the entries of , so that . Taking -coordinates of both sides, The right-hand side is the linear combination of the columns of with the weights , which is the product ( ).     Reading the arrow. The subscript of is read from right to left, in the order in which the product is carried out: -coordinates go in on the right, and -coordinates come out on the left. In the two 's stand next to each other, and the basis that is left over, , is the basis of the answer.   Computing a Change of Basis Matrix   Continuing , find and verify it on .    In , we have and , which means   For instance, with ,      A Change of Basis Matrix in   Continuing , find the change of basis matrix for the two bases of , and verify it on .    Write in the order given. The columns of are the -coordinates of the elements of . Each is quick to find: so, reading the coefficients columnwise,   Verifying on with the coordinate vectors found in :   In this example and in , the relations between the two bases could be seen by inspection. When they cannot, gives a method that always works.      Computing Change of Basis Matrices in   asks for the coordinates of each vector of relative to . So far we have read them off from relations that were given to us. In there is a systematic way to find them. It starts from the one basis in which coordinates cost nothing: the standard basis , the columns of . Since , every vector of is its own coordinate vector relative to : .   The Matrix of a Basis   Let be a basis of , and let be the standard basis. Then and for every in ,     Since , the columns of are ( ). The second claim is with and , because .    Read as an equation for the unknown , the second formula says how to find coordinates in : is the solution of the linear system with augmented matrix .   Change of Basis Through the Standard Basis   Let and be two bases of , and let be the standard basis. Then is invertible, and     The columns of are the vectors of ( ). They are linearly independent, so is invertible by .  Let be a vector of . Applying to each of the two bases, Multiplying both ends on the left by gives So the matrix turns -coordinates into -coordinates. Now take , the th vector of . Its -coordinate vector is , and is the th column of . Hence the th column of is , which is the th column of .     shows the theorem as a picture. The vector sits at the top, and its two coordinate vectors at the bottom. Going up from to and then down to gives the same result as going straight across.   Changing coordinates in through the standard basis: up with (olive), then down with (mustard), is the same as across with (black). The wine arrow is .   A triangle of arrows. The vector x is at the top, its B1 coordinate vector at the bottom left and its B2 coordinate vector at the bottom right. Arrows lead from each coordinate vector up to x, an arrow leads from x down to the B2 coordinate vector, and an arrow along the bottom leads from the B1 coordinate vector to the B2 coordinate vector.       \\vec{x} = [\\vec{x}]_{\\mathcal{E}}  \\text{standard coordinates}    [\\vec{x}]_{\\mathcal{B}_1}  \\mathcal{B}_1\\text{-coordinates}    [\\vec{x}]_{\\mathcal{B}_2}  \\mathcal{B}_2\\text{-coordinates}     P_{\\mathcal{E} \\leftarrow \\mathcal{B}_1}     P_{\\mathcal{E} \\leftarrow \\mathcal{B}_2}     (P_{\\mathcal{E} \\leftarrow \\mathcal{B}_2})^{-1}     P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1}                    The formula of asks for an inverse and a product. Row reduction delivers both at once.   Change of Basis by Row Reduction   Let and be two bases of . To find :     Take the matrix with the vectors of the new basis to the left of the bar and the vectors of the old basis to the right.    Perform elementary row operations to transform it into a reduced row-echelon matrix ( ).     The result is : the change of basis matrix is the block to the right of the bar.    Why does the algorithm work? By , column of is : the weights for which . Finding them means solving the linear system with augmented matrix . The systems, one for each , have the same coefficient matrix, so the same row operations solve all of them, and nothing is lost by carrying the right-hand sides along together. The left block reduces to because its columns form a basis of ( ), and then the th column to the right of the bar is the solution of the th system.  The Matrix Inversion Algorithm ( ) is the special case in which the old basis is the standard basis: the right block starts as , and the result is , as says it should be.   Mind the order. The basis you are changing to goes to the left of the bar, and the basis you are changing from goes to the right. With the two blocks exchanged, the same reduction returns the matrix of the opposite change, . The two matrices are related in the simplest possible way.   Reversing a Change of Basis   Let and be two bases of a vector space . Then is invertible, and     Write and , and let . By , used once for each matrix, every vector of satisfies For the coordinate vector is , so : the th column of is the th column of . This holds for , so . By , is invertible, and multiplying on the right by gives .     Three Ways to One Change of Basis Matrix   In , consider the bases and the vector .     Find and .    Find from , one column at a time.    Find again, with .    Check that , and that the matrix agrees with the formula of .    Find .        (I) By , is the solution of the system with augmented matrix : so . Indeed, . In the same way, with and to the left of the bar, so .   (II) The columns of are and . Each is found as in part (I), with and then in place of : Therefore and The two reductions used the same row operations, because the two systems have the same coefficient matrix.   (III) So we may do both reductions at once. With the new basis to the left of the bar and the old basis to the right, The result is : the block to the right of the bar is the matrix of part (II).   (IV) On , For the formula, the matrices of the two bases are and gives Then    (V) By , is the inverse of the matrix we found. Its determinant is , so As a check, its first column says that , and indeed     Sage does the reduction of part (III) in one line. Each basis is entered as a matrix whose columns are the basis vectors, and the new basis is augmented by the old one.    Finding a Basis from Its Change of Basis Matrix   In , and are two ordered bases, and the change of basis matrix from to is In each part one of the two bases is given, and the question is what the other one must be. Answer each part, then select Check Me to see feedback. You can change an answer and check again.     Suppose that the new basis is given: and . Then the entries of are and , and the entries of are and .        Yes. The first column of the matrix is , so , and its first entry is .        is the weight on in . It is an entry of , not of . Carry out the combination.       That treats the given vectors as the old basis. Here they are the new basis, and , and the first column of the matrix holds the weights that build from them.       By , the first column of the matrix is , so . Compute this combination.         Yes: .        is the weight on in . It is an entry of , not of . Carry out the combination.       That is the second entry of the product of the matrix with . The matrix does not multiply : its first column holds the weights in .       Take the second entry of .         Yes. The second column of the matrix is , so , and its first entry is .        is a weight in . It is an entry of , not of . Carry out the combination.       That is the first entry of the product of the matrix with . The matrix does not multiply : its second column holds the weights in .       The second column of the matrix is , so . Compute this combination.         Yes: .        is a weight in . It is an entry of , not of . Carry out the combination.       Take the second entry of .         Now suppose instead that the same two vectors are the old basis: and , with the same matrix . Then the entries of are and , and the entries of are and .        Yes. The columns of the matrix still say and , but now the unknowns are and . Subtracting, , whose first entry is .       That is part (a) again: a combination of the given vectors with a column of the matrix as weights. Here the given vectors are and , and the columns say and . Solve these for and .        is the weight on in . It is an entry of , not of . Carry out the combination.       The columns of the matrix say and . Solve these two equations for and , then put in the given and .         Yes: .       That is part (a) again. Here the unknowns are and : solve and for them.       Check the order of the subtraction: .       Subtract the second relation from the first to get , and take its second entry.         Yes. From , , whose first entry is .       That is part (a) again. Here the unknowns are and : solve and for them.        is the weight on in . It is an entry of , not of . Carry out the combination.       Once is known, the relation gives .         Yes: . As a check, and .        is the weight on in . It is an entry of , not of . Carry out the combination.       Take the second entry of , with .          Change of Basis in Other Vector Spaces   row reduces columns of numbers, so it needs vectors of . In or the vectors are polynomials or matrices, but coordinates turn them into columns.   Going Through Coordinates  To find a change of basis matrix in a vector space other than :   Choose a basis of in which coordinates can be read off: in , or the matrices with a single entry in .    Write every vector of and of as its coordinate vector relative to . These are columns in , where .    Apply to the columns, with those of the new basis to the left of the bar and those of the old basis to the right.     This is allowed because taking coordinates respects sums and scalar multiples, as we saw in the proof of , and because a vector is determined by its coordinates. So a relation holds in exactly when holds in : the weights that the algorithm finds for the columns are the weights for the polynomials or matrices themselves.  Keep in mind what the matrix multiplies. If the vectors of are matrices, then is , and it multiplies the column in , never the matrix itself. In the same way, in it is and multiplies the coordinate column of a polynomial.    A Change of Basis in Through the Standard Basis   In , let be the standard basis, and consider the basis      Find .    Find .    Find the coordinates of relative to .        (I) Relative to , the coordinates of a polynomial are its coefficients. Writing every polynomial of with all three of them, The three coefficients of each line form the coordinate vector of that polynomial relative to . By , these coordinate vectors are the columns of the matrix we want: In the words of , the new basis has the coordinate columns , so the matrix to reduce is . Its left block is already , and no row operation is needed.   (II) Now is the new basis and the old one, so the two blocks change places: Therefore This reduction is the Matrix Inversion Algorithm ( ) applied to , in agreement with : .   (III) The coefficients of are , and ; they are the entries of . So gives As a check, The matrix multiplied the column , not the polynomial .     True or False? Change of Basis Matrices   Let , and be bases of . Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     Row reducing gives .    False. Here the vectors of are to the left of the bar, so the columns on the right come out as the -coordinates of the vectors of . The result is , the matrix of the opposite change. In the new basis goes to the left.      Every change of basis matrix is invertible.    True. By , the inverse of is : changing back undoes the change.       .    True. For every , ( ). With , for which , this says that column of the product is , which is column of . The arrows chain: the two 's in the middle meet.      If , then for every .    True. Column of the matrix is ( ). If it is , then .      "
},
{
  "id": "thm-coordinates-unique",
  "level": "2",
  "url": "sec-coordinates.html#thm-coordinates-unique",
  "type": "Theorem",
  "number": "7.17",
  "title": "Coordinates Are Unique.",
  "body": " Coordinates Are Unique   Let be a basis for a vector space . Then for each , there exists a unique set of scalars such that    "
},
{
  "id": "def-coordinate-vector",
  "level": "2",
  "url": "sec-coordinates.html#def-coordinate-vector",
  "type": "Definition",
  "number": "7.18",
  "title": "Coordinate Vector and Coordinate Mapping.",
  "body": " Coordinate Vector and Coordinate Mapping   The coordinates of relative to the basis are denoted by and the mapping is known as the coordinate mapping .   "
},
{
  "id": "eg-coordinates-two-bases",
  "level": "2",
  "url": "sec-coordinates.html#eg-coordinates-two-bases",
  "type": "Example",
  "number": "7.19",
  "title": "The Same Vector in Two Coordinate Systems.",
  "body": " The Same Vector in Two Coordinate Systems   Let be the standard basis of and let be a second basis, related to the first by   A vector has . Find . Then write and in standard coordinates, and sketch the grid that rules on the plane.    A vector with , i.e., , has The vector has not moved; only the grid we measure it against has changed.  Solving the two relations above for and gives so rules the plane with a grid of parallelograms rather than squares.   The same vector measured against two different bases. Its coordinates change because the grid changes, not because the vector moves. In each panel the two scaled basis vectors are laid tip to tail, and is the diagonal of the parallelogram they span.    In : , so .                \\vec{e}_1  \\vec{e}_2  2\\vec{e}_2  \\vec{x}                  In : , so .                            \\vec{b}_1  \\vec{b}_2  \\tfrac{3}{2}\\vec{b}_1  2\\vec{b}_2  \\vec{x}                      Predict before playing. If the grid changes while the tip of stays fixed, must its coordinate pair stay the same?   Animate the two coordinate systems. The wine vector stays fixed while the standard grid changes into the grid for and . The olive and mustard contributions add head to tail to the same vector at every stage. Use Play, the endpoint buttons, or the slider to compare the two coordinate descriptions.   To keep a valid basis throughout the motion, at progress we use The determinant of these two columns is , so they are always independent ( and ). The changing coordinates are Indeed, their scaled arrows sum to At the end this reads : the new coordinates are , and the geometric vector has stayed in place.  What changed—the vector, its coordinates, or both?   "
},
{
  "id": "eg-cartesian-polar",
  "level": "2",
  "url": "sec-coordinates.html#eg-cartesian-polar",
  "type": "Example",
  "number": "7.21",
  "title": "A Vector in Cartesian and Polar Coordinates.",
  "body": " A Vector in Cartesian and Polar Coordinates   Let . Represent in Cartesian and in polar coordinates, and decide which of the two descriptions is a coordinate vector in the sense of .     Cartesian coordinates. Relative to the standard basis , Cartesian coordinates are exactly coordinates relative to a basis.   Polar coordinates. The same vector is described by its length and its angle with the positive -axis: so that   Is the pair a coordinate vector relative to some basis? No. Coordinate mappings are linear, and is not: doubling the vector gives with polar data , whereas doubling the pair would give . The length doubles, but the angle does not. Polar coordinates are a genuinely nonlinear way of labeling the plane.   "
},
{
  "id": "eg-matrix-two-bases",
  "level": "2",
  "url": "sec-coordinates.html#eg-matrix-two-bases",
  "type": "Example",
  "number": "7.22",
  "title": "The Same Matrix in Two Coordinate Systems.",
  "body": " The Same Matrix in Two Coordinate Systems   Coordinates work in any vector space, not just in . In ( ), consider the matrix , the standard ordered basis and the ordered basis Find the two representations and .     Relative to . The entries of are its coordinates:    Relative to . First, is indeed a basis: setting a combination of its four matrices equal to the zero matrix and comparing the , , , and entries in that order forces every coefficient to vanish, so the set is linearly independent, and four independent vectors in the four-dimensional space form a basis. Now write Comparing entries: the entry gives , then the entry gives , so ; the entry gives , then the entry gives , so . Hence The same matrix, two coordinate vectors one for each choice of basis.   "
},
{
  "id": "ck-coordinates-without-vectors",
  "level": "2",
  "url": "sec-coordinates.html#ck-coordinates-without-vectors",
  "type": "Checkpoint",
  "number": "7.23",
  "title": "Coordinates Without the Vectors.",
  "body": " Coordinates Without the Vectors   A vector space has two ordered bases, and . We are not told what is or what these four vectors are, only how the two bases are related: Answer each part, then select Check Me to see feedback. You can change an answer and check again.     A vector has . Then the first entry of is and its second entry is .        Yes: .        is the weight on , not on . Start from and substitute the two relations.       That pairs the weights and with the two coefficients of the first relation. Each relation expands one basis vector, so substitute instead: , and collect the multiples of .       By , . Replace and using the relations and collect the multiples of .         Yes: the multiples of add up to , so .        is the weight on , not on . Start from and substitute the two relations.       That pairs the weights and with the two coefficients of the second relation. Each relation expands one basis vector, so substitute instead: , and collect the multiples of .       In , collect the multiples of .         A vector has . Then the first entry of is and its second entry is .        Yes. Write . Since and coordinates are unique ( ), and , so and .       That is the substitution of part (a) again: it gives the -coordinates of . Here the unknowns are the weights on and . Write and solve for and .        is the weight on , not on . Write , substitute the relations, and compare with .       Write , substitute the relations, and compare with . You get two equations for and .         Yes. As a check, .       That is the substitution of part (a) again. Here the unknowns are the weights on and : solve and .       From , solve and .         Which of these statements are true? Select all of them.            : true. The relation is exactly this statement.            : true, because . Relative to its own basis, a basis vector always has a coordinate vector of this kind, whatever the vector itself is.            : false. The vector whose -coordinates are and is . So , and both entries of are .      Some nonzero vector of has the same coordinate vector relative to as relative to .    The same coordinates in both bases: false. If has entries and , then , so has entries and . The two coordinate vectors agree only if and , which forces and then .      "
},
{
  "id": "def-change-of-basis",
  "level": "2",
  "url": "sec-coordinates.html#def-change-of-basis",
  "type": "Definition",
  "number": "7.24",
  "title": "Change of Basis Matrix.",
  "body": " Change of Basis Matrix   Let and be two bases of a vector space . The change of basis matrix from to is the matrix whose columns are the coordinate vectors ( ) of the vectors of relative to .   "
},
{
  "id": "thm-change-of-basis-formula",
  "level": "2",
  "url": "sec-coordinates.html#thm-change-of-basis-formula",
  "type": "Theorem",
  "number": "7.25",
  "title": "Why the Change of Basis Matrix Works.",
  "body": " Why the Change of Basis Matrix Works   Let and be two bases of a vector space . Then for every vector in ,     Taking coordinates respects sums and scalar multiples. Indeed, if and , then for every scalar . Since coordinates are unique ( ), this says that   Now let be a vector of , and let be the entries of , so that . Taking -coordinates of both sides, The right-hand side is the linear combination of the columns of with the weights , which is the product ( ).   "
},
{
  "id": "eg-change-of-basis",
  "level": "2",
  "url": "sec-coordinates.html#eg-change-of-basis",
  "type": "Example",
  "number": "7.26",
  "title": "Computing a Change of Basis Matrix.",
  "body": " Computing a Change of Basis Matrix   Continuing , find and verify it on .    In , we have and , which means   For instance, with ,    "
},
{
  "id": "eg-change-of-basis-m22",
  "level": "2",
  "url": "sec-coordinates.html#eg-change-of-basis-m22",
  "type": "Example",
  "number": "7.27",
  "title": "A Change of Basis Matrix in <span class=\"process-math\">\\(\\mathbb{M}_{22}\\)<\/span>.",
  "body": " A Change of Basis Matrix in   Continuing , find the change of basis matrix for the two bases of , and verify it on .    Write in the order given. The columns of are the -coordinates of the elements of . Each is quick to find: so, reading the coefficients columnwise,   Verifying on with the coordinate vectors found in :   In this example and in , the relations between the two bases could be seen by inspection. When they cannot, gives a method that always works.   "
},
{
  "id": "cor-matrix-of-a-basis",
  "level": "2",
  "url": "sec-coordinates.html#cor-matrix-of-a-basis",
  "type": "Corollary",
  "number": "7.28",
  "title": "The Matrix of a Basis.",
  "body": " The Matrix of a Basis   Let be a basis of , and let be the standard basis. Then and for every in ,     Since , the columns of are ( ). The second claim is with and , because .   "
},
{
  "id": "thm-change-of-basis-via-standard",
  "level": "2",
  "url": "sec-coordinates.html#thm-change-of-basis-via-standard",
  "type": "Theorem",
  "number": "7.29",
  "title": "Change of Basis Through the Standard Basis.",
  "body": " Change of Basis Through the Standard Basis   Let and be two bases of , and let be the standard basis. Then is invertible, and     The columns of are the vectors of ( ). They are linearly independent, so is invertible by .  Let be a vector of . Applying to each of the two bases, Multiplying both ends on the left by gives So the matrix turns -coordinates into -coordinates. Now take , the th vector of . Its -coordinate vector is , and is the th column of . Hence the th column of is , which is the th column of .   "
},
{
  "id": "fig-change-of-basis-triangle",
  "level": "2",
  "url": "sec-coordinates.html#fig-change-of-basis-triangle",
  "type": "Figure",
  "number": "7.30",
  "title": "",
  "body": " Changing coordinates in through the standard basis: up with (olive), then down with (mustard), is the same as across with (black). The wine arrow is .   A triangle of arrows. The vector x is at the top, its B1 coordinate vector at the bottom left and its B2 coordinate vector at the bottom right. Arrows lead from each coordinate vector up to x, an arrow leads from x down to the B2 coordinate vector, and an arrow along the bottom leads from the B1 coordinate vector to the B2 coordinate vector.       \\vec{x} = [\\vec{x}]_{\\mathcal{E}}  \\text{standard coordinates}    [\\vec{x}]_{\\mathcal{B}_1}  \\mathcal{B}_1\\text{-coordinates}    [\\vec{x}]_{\\mathcal{B}_2}  \\mathcal{B}_2\\text{-coordinates}     P_{\\mathcal{E} \\leftarrow \\mathcal{B}_1}     P_{\\mathcal{E} \\leftarrow \\mathcal{B}_2}     (P_{\\mathcal{E} \\leftarrow \\mathcal{B}_2})^{-1}     P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1}                   "
},
{
  "id": "alg-change-of-basis",
  "level": "2",
  "url": "sec-coordinates.html#alg-change-of-basis",
  "type": "Algorithm",
  "number": "7.31",
  "title": "Change of Basis by Row Reduction.",
  "body": " Change of Basis by Row Reduction   Let and be two bases of . To find :     Take the matrix with the vectors of the new basis to the left of the bar and the vectors of the old basis to the right.    Perform elementary row operations to transform it into a reduced row-echelon matrix ( ).     The result is : the change of basis matrix is the block to the right of the bar.   "
},
{
  "id": "thm-change-of-basis-inverse",
  "level": "2",
  "url": "sec-coordinates.html#thm-change-of-basis-inverse",
  "type": "Theorem",
  "number": "7.32",
  "title": "Reversing a Change of Basis.",
  "body": " Reversing a Change of Basis   Let and be two bases of a vector space . Then is invertible, and     Write and , and let . By , used once for each matrix, every vector of satisfies For the coordinate vector is , so : the th column of is the th column of . This holds for , so . By , is invertible, and multiplying on the right by gives .   "
},
{
  "id": "eg-change-of-basis-three-ways",
  "level": "2",
  "url": "sec-coordinates.html#eg-change-of-basis-three-ways",
  "type": "Example",
  "number": "7.33",
  "title": "Three Ways to One Change of Basis Matrix.",
  "body": " Three Ways to One Change of Basis Matrix   In , consider the bases and the vector .     Find and .    Find from , one column at a time.    Find again, with .    Check that , and that the matrix agrees with the formula of .    Find .        (I) By , is the solution of the system with augmented matrix : so . Indeed, . In the same way, with and to the left of the bar, so .   (II) The columns of are and . Each is found as in part (I), with and then in place of : Therefore and The two reductions used the same row operations, because the two systems have the same coefficient matrix.   (III) So we may do both reductions at once. With the new basis to the left of the bar and the old basis to the right, The result is : the block to the right of the bar is the matrix of part (II).   (IV) On , For the formula, the matrices of the two bases are and gives Then    (V) By , is the inverse of the matrix we found. Its determinant is , so As a check, its first column says that , and indeed    "
},
{
  "id": "ck-basis-from-change-of-basis",
  "level": "2",
  "url": "sec-coordinates.html#ck-basis-from-change-of-basis",
  "type": "Checkpoint",
  "number": "7.34",
  "title": "Finding a Basis from Its Change of Basis Matrix.",
  "body": " Finding a Basis from Its Change of Basis Matrix   In , and are two ordered bases, and the change of basis matrix from to is In each part one of the two bases is given, and the question is what the other one must be. Answer each part, then select Check Me to see feedback. You can change an answer and check again.     Suppose that the new basis is given: and . Then the entries of are and , and the entries of are and .        Yes. The first column of the matrix is , so , and its first entry is .        is the weight on in . It is an entry of , not of . Carry out the combination.       That treats the given vectors as the old basis. Here they are the new basis, and , and the first column of the matrix holds the weights that build from them.       By , the first column of the matrix is , so . Compute this combination.         Yes: .        is the weight on in . It is an entry of , not of . Carry out the combination.       That is the second entry of the product of the matrix with . The matrix does not multiply : its first column holds the weights in .       Take the second entry of .         Yes. The second column of the matrix is , so , and its first entry is .        is a weight in . It is an entry of , not of . Carry out the combination.       That is the first entry of the product of the matrix with . The matrix does not multiply : its second column holds the weights in .       The second column of the matrix is , so . Compute this combination.         Yes: .        is a weight in . It is an entry of , not of . Carry out the combination.       Take the second entry of .         Now suppose instead that the same two vectors are the old basis: and , with the same matrix . Then the entries of are and , and the entries of are and .        Yes. The columns of the matrix still say and , but now the unknowns are and . Subtracting, , whose first entry is .       That is part (a) again: a combination of the given vectors with a column of the matrix as weights. Here the given vectors are and , and the columns say and . Solve these for and .        is the weight on in . It is an entry of , not of . Carry out the combination.       The columns of the matrix say and . Solve these two equations for and , then put in the given and .         Yes: .       That is part (a) again. Here the unknowns are and : solve and for them.       Check the order of the subtraction: .       Subtract the second relation from the first to get , and take its second entry.         Yes. From , , whose first entry is .       That is part (a) again. Here the unknowns are and : solve and for them.        is the weight on in . It is an entry of , not of . Carry out the combination.       Once is known, the relation gives .         Yes: . As a check, and .        is the weight on in . It is an entry of , not of . Carry out the combination.       Take the second entry of , with .       "
},
{
  "id": "rem-going-through-coordinates",
  "level": "2",
  "url": "sec-coordinates.html#rem-going-through-coordinates",
  "type": "Remark",
  "number": "7.35",
  "title": "Going Through Coordinates.",
  "body": " Going Through Coordinates  To find a change of basis matrix in a vector space other than :   Choose a basis of in which coordinates can be read off: in , or the matrices with a single entry in .    Write every vector of and of as its coordinate vector relative to . These are columns in , where .    Apply to the columns, with those of the new basis to the left of the bar and those of the old basis to the right.     This is allowed because taking coordinates respects sums and scalar multiples, as we saw in the proof of , and because a vector is determined by its coordinates. So a relation holds in exactly when holds in : the weights that the algorithm finds for the columns are the weights for the polynomials or matrices themselves.  Keep in mind what the matrix multiplies. If the vectors of are matrices, then is , and it multiplies the column in , never the matrix itself. In the same way, in it is and multiplies the coordinate column of a polynomial.  "
},
{
  "id": "eg-change-of-basis-p2-standard",
  "level": "2",
  "url": "sec-coordinates.html#eg-change-of-basis-p2-standard",
  "type": "Example",
  "number": "7.36",
  "title": "A Change of Basis in <span class=\"process-math\">\\(\\mathbb{P}_2\\)<\/span> Through the Standard Basis.",
  "body": " A Change of Basis in Through the Standard Basis   In , let be the standard basis, and consider the basis      Find .    Find .    Find the coordinates of relative to .        (I) Relative to , the coordinates of a polynomial are its coefficients. Writing every polynomial of with all three of them, The three coefficients of each line form the coordinate vector of that polynomial relative to . By , these coordinate vectors are the columns of the matrix we want: In the words of , the new basis has the coordinate columns , so the matrix to reduce is . Its left block is already , and no row operation is needed.   (II) Now is the new basis and the old one, so the two blocks change places: Therefore This reduction is the Matrix Inversion Algorithm ( ) applied to , in agreement with : .   (III) The coefficients of are , and ; they are the entries of . So gives As a check, The matrix multiplied the column , not the polynomial .   "
},
{
  "id": "eg-change-of-basis-true-false",
  "level": "2",
  "url": "sec-coordinates.html#eg-change-of-basis-true-false",
  "type": "Example",
  "number": "7.37",
  "title": "True or False? Change of Basis Matrices.",
  "body": " True or False? Change of Basis Matrices   Let , and be bases of . Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     Row reducing gives .    False. Here the vectors of are to the left of the bar, so the columns on the right come out as the -coordinates of the vectors of . The result is , the matrix of the opposite change. In the new basis goes to the left.      Every change of basis matrix is invertible.    True. By , the inverse of is : changing back undoes the change.       .    True. For every , ( ). With , for which , this says that column of the product is , which is column of . The arrows chain: the two 's in the middle meet.      If , then for every .    True. Column of the matrix is ( ). If it is , then .    "
},
{
  "id": "sec-matrix-of-transformation",
  "level": "1",
  "url": "sec-matrix-of-transformation.html",
  "type": "Section",
  "number": "7.5",
  "title": "The Matrix of a Linear Transformation",
  "body": " The Matrix of a Linear Transformation   A linear transformation has no single matrix: it has one matrix per choice of basis for the domain and codomain. Changing those choices multiplies the matrix on the left and on the right by change of basis matrices, and a well-chosen basis can make the matrix strikingly simple.    Four Matrices for One Transformation   The Same Transformation in Different Bases   Let be the linear transformation given by and let and be the bases.    Compute the matrix of with respect to .  Compute the matrix of with respect to .   Find the matrix of if the bases and are used for domain and codomain respectively.    Find the matrix of if the bases and are used for domain and codomain respectively.       First the two change of basis matrices, which we will need throughout. Since is the standard basis, the columns of are the vectors of ( ), and is its inverse ( ), which gives at once: By , the columns of hold the relations between the two bases:    (I) Since and , gives    (II) We compute the images of the new basis vectors and express them in the new basis:  which gives   Alternatively, starting from and inserting , i.e., where Note how much simpler is than : in the basis the transformation just scales by and by . Indeed This is exactly the phenomenon that the next chapter is about.   (III) First method. Express the images of the basis vectors in the basis:  so .   (III) Second method. From , multiply both sides by :    (IV) First method.     (IV) Second method.  or equally      The Same Game in   Let be the linear transformation and consider the ordered bases and of .    Compute the matrix of with respect to .  Compute the matrix of with respect to .   Find the matrix of if the bases and are used for domain and codomain respectively.    Find the matrix of if the bases and are used for domain and codomain respectively.       Unlike in , the vectors here are polynomials, not columns. The coordinate maps ( ) are the bridge: they are isomorphisms ( ) , and once every polynomial is replaced by its coordinate vector, all four computations become the same matrix arithmetic in as before.  The strategy is captured by the following diagram. A basis chosen for the domain identifies with , and so does a basis chosen for the codomain. Through these two coordinate maps the transformation corresponds to a matrix transformation .   The transformation and the matrix transformation induced by the coordinate maps of the two chosen bases.   A commutative square: T maps P2 to P2 across the top, a matrix A maps R3 to R3 across the bottom, and the coordinate maps of the domain basis and of the codomain basis join top to bottom.      \\mathbb{P}_2  \\mathbb{P}_2  \\mathbb{R}^3  \\mathbb{R}^3    T     \\text{domain basis}     \\text{codomain basis}     A  \\text{matrix transformation}                 The four matrices of this example are the four ways of choosing the two bases:   Matrix Basis for the domain Basis for the codomain       In every case the square says the same thing: taking coordinates and then multiplying by the matrix gives the same result as applying and then taking coordinates. For , for instance, .  First the change-of-basis matrices. Here is the standard basis of , so the coefficients of the elements of , read columnwise, are the columns of ( ), and is its inverse ( ):    (I) Transform the basis elements of and read the outputs in : whose coordinate vectors form the columns    (II) First method. Transform the basis elements of and express the outputs in : so   At the level of the ordered basis, this computation is the following diagram. Along the top, sends each element of to its image. The coordinate maps turn the elements of into the standard basis columns of and the images into their -coordinate vectors, and must carry the former to the latter. That is why the coordinate vectors of the images are the columns of .   The action of on the ordered basis and the corresponding matrix . One colour marks a basis element, its image and their coordinate vectors.   A square in which T carries 1, 1 + x, 1 + x + x squared to 1, 2 + x, 2 + 3x + x squared, while A2 carries the standard basis columns of R3 to the columns (1,0,0), (1,1,0), (-1,2,1).       1  1+x  1+x+x^2    1  2+x  2+3x+x^2      1  0  0    0  1  0    0  0  1      1  0  0    1  1  0    -1  2  1       [\\,\\cdot\\,]_{\\mathcal{B}_2}       [\\,\\cdot\\,]_{\\mathcal{B}_2}     T     A_2                     For the other three matrices only the labels change: the top left holds the basis of the domain, and the images are read in the basis of the codomain.   (II) Second method. Exactly as in ,    (III) Multiplying on the left by converts the output coordinates, As a spot check on the second column: is itself the second element of , so its -coordinates are .    (IV) This time the input coordinates arrive in and must be converted before can act: As a spot check on the third column: , whose -coordinates are .       A Transformation between Different Vector Spaces   From to   Let be the space of all matrices and let be the space of all polynomials of at most degree . Define as the transformation given by for all .     Describe the kernel of ( ). Is one-to-one?    Express the range of as a span of a linearly independent set of matrices. Is onto?   Is an isomorphism?   Extend the basis of the range of such that the extended basis, , spans .    Consider the ordered basis and the ordered basis for and find the matrix of the transformation .    Consider the ordered basis and the ordered basis for and find the matrix of the transformation .        (1)  Setting gives and the last two force , whence . This is the trivial solution.  Hence the kernel only contains the zero vector of , which is known as the zero polynomial , and is one-to-one:    (2) The output of is We can check that is a linearly independent set and hence this set is a basis for the range of , since the range of is . This means , whereas . Therefore is NOT onto.   (3) No ( ). is not onto.   (4) We want to add a fourth matrix, , such that cannot be written as . In other words, writing , the following must NOT have a solution: As a system of linear equations in we have If , then the system is inconsistent. For example, choose , , which gives .  Therefore, the set is a basis for .   (5) The strategy is captured by the following diagram. The coordinate maps identify with and with , so the transformation corresponds to a matrix transformation .   The transformation and the matrix transformation induced by the coordinate isomorphisms.       \\mathbb{P}_2  \\mathbb{M}_{22}  \\mathbb{R}^3  \\mathbb{R}^4   S     \\text{matrix transformation}                At the level of the ordered bases, sends the three elements of to , the first three elements of . The coordinate maps turn into the standard basis columns of and into the first three standard basis columns of , and the induced matrix transformation, given by a matrix , must carry the former to the latter:   The action of on the ordered basis and the corresponding matrix . One colour marks a basis element, its image and their coordinate vectors.   A square in which S carries 1, x, x squared to the matrices M0, M1, M2, while A1 carries the standard basis columns of R3 to the first three standard basis columns of R4.       1  x  x^2    M_0  M_1  M_2      1  0  0    0  1  0    0  0  1      1  0  0  0    0  1  0  0    0  0  1  0       [\\,\\cdot\\,]_{\\mathcal{B}}       [\\,\\cdot\\,]_{\\mathcal{B}_1}     S     A_1                     Here is how the elements of are transformed: which means, reading each image in the basis , To find we had to express , , in terms of the basis elements , and . In other words, we needed to figure out how the basis elements of the domain transform with respect to the basis of the codomain. The fourth element of is not the image of a basis element, which is why the last row of is zero.  After finding the output of the matrix transformation, we can use the isomorphism between and and write the output as a matrix.   (6) Write , , , and , so that . Then and therefore   The picture is the one of with a single change: still sends to , but the images are now read in the basis .   The action of on the ordered basis , with the images read in the basis , and the corresponding matrix .   A square in which S carries 1, x, x squared to the matrices M0, M1, M2, while A2 carries the standard basis columns of R3 to the columns (1,-1,1,0), (0,1,1,1), (1,0,0,1).       1  x  x^2    M_0  M_1  M_2      1  0  0    0  1  0    0  0  1      1  -1  1  0    0  1  1  1    1  0  0  1       [\\,\\cdot\\,]_{\\mathcal{B}}       [\\,\\cdot\\,]_{\\mathcal{B}_2}     S     A_2                     Alternatively, we can find a matrix that changes the basis to . From we get   The reason is the familiar one: from , multiplying both sides by gives .     The Trace as a Transformation   The trace of a square matrix is the sum of its diagonal entries. On it defines the map , where the codomain is itself a vector space, of dimension , with ordered basis .    Show that is a linear transformation.   Describe and find a basis for it. Is one-to-one?   What is the range of ? Is it onto?  Is an isomorphism?  Verify the rank nullity relation for .   Consider the ordered basis of , where has a in position and zeros elsewhere, and the ordered basis of . Find the matrix of the transformation .    Use that matrix to compute through coordinates.    What is the matrix of if the basis of the codomain is changed to ?        (1) For matrices , and a scalar , so respects addition and scalar multiplication and is a linear transformation.   (2) A matrix is in the kernel exactly when its diagonal entries cancel: The three spanning matrices are linearly independent (they occupy different entries), so they form a basis and . Since the kernel contains nonzero vectors for instance  the transformation is NOT one-to-one (compare ).   (3) Every real number is a trace: for any , Hence the range is all of and is onto.   (4) No. An isomorphism must be one-to-one and onto ( ), and by (2) the trace is not one-to-one. (No transformation could be an isomorphism: the dimensions and do not match.)   (5) From (2) and (3), as the rank nullity relation ( ) predicts.   (6) The strategy is the one of . The coordinate map of identifies with , and the coordinate map of identifies with (the number has the single coordinate ). So the trace corresponds to a matrix transformation .   The transformation and the matrix transformation induced by the coordinate maps.   A commutative square: the trace maps M22 to R across the top, a matrix A maps R4 to R1 across the bottom, and the coordinate maps of the two bases join top to bottom.      \\mathbb{M}_{22}  \\mathbb{R}  \\mathbb{R}^4  \\mathbb{R}^1    \\operatorname{tr}     [\\,\\cdot\\,]_{\\mathcal{B}}     [\\,\\cdot\\,]_{\\{1\\}}     A  \\text{matrix transformation}                 We transform the basis elements of the domain and read each output in the basis of : Each column of the matrix is the coordinate vector of one output, which here is a single number, so the matrix of the transformation is the row   At the level of the ordered basis, the trace sends to . In coordinates, the four standard basis columns of go to the four columns , which side by side are the matrix :   The action of on the ordered basis and the corresponding matrix .   A square in which the trace carries M11, M12, M21, M22 to 1, 0, 0, 1, while A carries the four standard basis columns of R4 to the one-entry columns 1, 0, 0, 1.       M_{11}  M_{12}  M_{21}  M_{22}    1  0  0  1      1  0  0  0    0  1  0  0    0  0  1  0    0  0  0  1      1    0    0    1        [\\,\\cdot\\,]_{\\mathcal{B}}        [\\,\\cdot\\,]_{\\{1\\}}     \\operatorname{tr}     A                     The corresponding matrix transformation tells the same story as (2) and (3) in the language of pivots: has a pivot in its only row, so it is onto, but it cannot have a pivot in every one of its four columns, so it is not one-to-one ( ).   (7) In the basis , which agrees with computing the trace directly: . This is the path down, across and up in : take coordinates, multiply by , and read the result as a real number.   (8) With respect to the basis of , a real number has coordinate , since . Each entry of the matrix is now the -coordinate of the corresponding output: As in , changing a basis of the codomain changes the rows of the matrix without changing the transformation itself. Here the only row is multiplied by ; there each new row is a linear combination of the old rows.     A Change of Basis in   Consider the standard ordered basis of and the set     Show that is a basis of .   Find the change-of-basis matrix , which converts -coordinates into -coordinates.    Find the coordinates of relative to the basis .        (1) Since ( ), it is enough to show that the three polynomials are linearly independent. Suppose that is, Comparing coefficients gives , then forces , and then forces . Only the trivial combination produces the zero polynomial, so is linearly independent and hence a basis of .   (2) The easy direction is the other one: each element of is already written in terms of , so reading off coordinates columnwise, The matrix we want is its inverse, , by . Row reducing to would produce it, as in . Here we can also find it directly, by expressing each element of in the basis : so that In the language of this section, is the matrix of the identity transformation with respect to the basis of the domain and the basis of the codomain: the transformation does nothing, and the matrix only translates between the two coordinate systems.   The identity transformation of and the matrix transformation induced by the coordinate maps of and .   A commutative square: the identity maps P2 to P2 across the top, the change of basis matrix maps R3 to R3 across the bottom, and the coordinate maps of B1 and B2 join top to bottom.      \\mathbb{P}_2  \\mathbb{P}_2  \\mathbb{R}^3  \\mathbb{R}^3    \\operatorname{id}     [\\,\\cdot\\,]_{\\mathcal{B}_1}     [\\,\\cdot\\,]_{\\mathcal{B}_2}     P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1}  \\text{matrix transformation}                 At the level of the ordered basis , the identity leaves where they are, but their coordinates are taken in on the left and in on the right. The -coordinate vectors of are the columns of :   The identity acting on the ordered basis and the corresponding matrix .   A square in which the identity carries 1, x, x squared to themselves, while the change of basis matrix carries the standard basis columns of R3 to the columns (1,0,0), (-1,1,0), (0,-1,1).       1  x  x^2    1  x  x^2      1  0  0    0  1  0    0  0  1      1  0  0    -1  1  0    0  -1  1       [\\,\\cdot\\,]_{\\mathcal{B}_1}       [\\,\\cdot\\,]_{\\mathcal{B}_2}     \\operatorname{id}     P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1}                      (3) Relative to the coordinates of are read off directly, and the matrix converts them: As a check,      "
},
{
  "id": "eg-four-matrices",
  "level": "2",
  "url": "sec-matrix-of-transformation.html#eg-four-matrices",
  "type": "Example",
  "number": "7.38",
  "title": "The Same Transformation in Different Bases.",
  "body": " The Same Transformation in Different Bases   Let be the linear transformation given by and let and be the bases.    Compute the matrix of with respect to .  Compute the matrix of with respect to .   Find the matrix of if the bases and are used for domain and codomain respectively.    Find the matrix of if the bases and are used for domain and codomain respectively.       First the two change of basis matrices, which we will need throughout. Since is the standard basis, the columns of are the vectors of ( ), and is its inverse ( ), which gives at once: By , the columns of hold the relations between the two bases:    (I) Since and , gives    (II) We compute the images of the new basis vectors and express them in the new basis:  which gives   Alternatively, starting from and inserting , i.e., where Note how much simpler is than : in the basis the transformation just scales by and by . Indeed This is exactly the phenomenon that the next chapter is about.   (III) First method. Express the images of the basis vectors in the basis:  so .   (III) Second method. From , multiply both sides by :    (IV) First method.     (IV) Second method.  or equally    "
},
{
  "id": "eg-four-matrices-p2",
  "level": "2",
  "url": "sec-matrix-of-transformation.html#eg-four-matrices-p2",
  "type": "Example",
  "number": "7.39",
  "title": "The Same Game in <span class=\"process-math\">\\(\\mathbb{P}_2\\)<\/span>.",
  "body": " The Same Game in   Let be the linear transformation and consider the ordered bases and of .    Compute the matrix of with respect to .  Compute the matrix of with respect to .   Find the matrix of if the bases and are used for domain and codomain respectively.    Find the matrix of if the bases and are used for domain and codomain respectively.       Unlike in , the vectors here are polynomials, not columns. The coordinate maps ( ) are the bridge: they are isomorphisms ( ) , and once every polynomial is replaced by its coordinate vector, all four computations become the same matrix arithmetic in as before.  The strategy is captured by the following diagram. A basis chosen for the domain identifies with , and so does a basis chosen for the codomain. Through these two coordinate maps the transformation corresponds to a matrix transformation .   The transformation and the matrix transformation induced by the coordinate maps of the two chosen bases.   A commutative square: T maps P2 to P2 across the top, a matrix A maps R3 to R3 across the bottom, and the coordinate maps of the domain basis and of the codomain basis join top to bottom.      \\mathbb{P}_2  \\mathbb{P}_2  \\mathbb{R}^3  \\mathbb{R}^3    T     \\text{domain basis}     \\text{codomain basis}     A  \\text{matrix transformation}                 The four matrices of this example are the four ways of choosing the two bases:   Matrix Basis for the domain Basis for the codomain       In every case the square says the same thing: taking coordinates and then multiplying by the matrix gives the same result as applying and then taking coordinates. For , for instance, .  First the change-of-basis matrices. Here is the standard basis of , so the coefficients of the elements of , read columnwise, are the columns of ( ), and is its inverse ( ):    (I) Transform the basis elements of and read the outputs in : whose coordinate vectors form the columns    (II) First method. Transform the basis elements of and express the outputs in : so   At the level of the ordered basis, this computation is the following diagram. Along the top, sends each element of to its image. The coordinate maps turn the elements of into the standard basis columns of and the images into their -coordinate vectors, and must carry the former to the latter. That is why the coordinate vectors of the images are the columns of .   The action of on the ordered basis and the corresponding matrix . One colour marks a basis element, its image and their coordinate vectors.   A square in which T carries 1, 1 + x, 1 + x + x squared to 1, 2 + x, 2 + 3x + x squared, while A2 carries the standard basis columns of R3 to the columns (1,0,0), (1,1,0), (-1,2,1).       1  1+x  1+x+x^2    1  2+x  2+3x+x^2      1  0  0    0  1  0    0  0  1      1  0  0    1  1  0    -1  2  1       [\\,\\cdot\\,]_{\\mathcal{B}_2}       [\\,\\cdot\\,]_{\\mathcal{B}_2}     T     A_2                     For the other three matrices only the labels change: the top left holds the basis of the domain, and the images are read in the basis of the codomain.   (II) Second method. Exactly as in ,    (III) Multiplying on the left by converts the output coordinates, As a spot check on the second column: is itself the second element of , so its -coordinates are .    (IV) This time the input coordinates arrive in and must be converted before can act: As a spot check on the third column: , whose -coordinates are .    "
},
{
  "id": "eg-p2-to-m22",
  "level": "2",
  "url": "sec-matrix-of-transformation.html#eg-p2-to-m22",
  "type": "Example",
  "number": "7.42",
  "title": "From <span class=\"process-math\">\\(\\mathbb{P}_2\\)<\/span> to <span class=\"process-math\">\\(\\mathbb{M}_{22}\\)<\/span>.",
  "body": " From to   Let be the space of all matrices and let be the space of all polynomials of at most degree . Define as the transformation given by for all .     Describe the kernel of ( ). Is one-to-one?    Express the range of as a span of a linearly independent set of matrices. Is onto?   Is an isomorphism?   Extend the basis of the range of such that the extended basis, , spans .    Consider the ordered basis and the ordered basis for and find the matrix of the transformation .    Consider the ordered basis and the ordered basis for and find the matrix of the transformation .        (1)  Setting gives and the last two force , whence . This is the trivial solution.  Hence the kernel only contains the zero vector of , which is known as the zero polynomial , and is one-to-one:    (2) The output of is We can check that is a linearly independent set and hence this set is a basis for the range of , since the range of is . This means , whereas . Therefore is NOT onto.   (3) No ( ). is not onto.   (4) We want to add a fourth matrix, , such that cannot be written as . In other words, writing , the following must NOT have a solution: As a system of linear equations in we have If , then the system is inconsistent. For example, choose , , which gives .  Therefore, the set is a basis for .   (5) The strategy is captured by the following diagram. The coordinate maps identify with and with , so the transformation corresponds to a matrix transformation .   The transformation and the matrix transformation induced by the coordinate isomorphisms.       \\mathbb{P}_2  \\mathbb{M}_{22}  \\mathbb{R}^3  \\mathbb{R}^4   S     \\text{matrix transformation}                At the level of the ordered bases, sends the three elements of to , the first three elements of . The coordinate maps turn into the standard basis columns of and into the first three standard basis columns of , and the induced matrix transformation, given by a matrix , must carry the former to the latter:   The action of on the ordered basis and the corresponding matrix . One colour marks a basis element, its image and their coordinate vectors.   A square in which S carries 1, x, x squared to the matrices M0, M1, M2, while A1 carries the standard basis columns of R3 to the first three standard basis columns of R4.       1  x  x^2    M_0  M_1  M_2      1  0  0    0  1  0    0  0  1      1  0  0  0    0  1  0  0    0  0  1  0       [\\,\\cdot\\,]_{\\mathcal{B}}       [\\,\\cdot\\,]_{\\mathcal{B}_1}     S     A_1                     Here is how the elements of are transformed: which means, reading each image in the basis , To find we had to express , , in terms of the basis elements , and . In other words, we needed to figure out how the basis elements of the domain transform with respect to the basis of the codomain. The fourth element of is not the image of a basis element, which is why the last row of is zero.  After finding the output of the matrix transformation, we can use the isomorphism between and and write the output as a matrix.   (6) Write , , , and , so that . Then and therefore   The picture is the one of with a single change: still sends to , but the images are now read in the basis .   The action of on the ordered basis , with the images read in the basis , and the corresponding matrix .   A square in which S carries 1, x, x squared to the matrices M0, M1, M2, while A2 carries the standard basis columns of R3 to the columns (1,-1,1,0), (0,1,1,1), (1,0,0,1).       1  x  x^2    M_0  M_1  M_2      1  0  0    0  1  0    0  0  1      1  -1  1  0    0  1  1  1    1  0  0  1       [\\,\\cdot\\,]_{\\mathcal{B}}       [\\,\\cdot\\,]_{\\mathcal{B}_2}     S     A_2                     Alternatively, we can find a matrix that changes the basis to . From we get   The reason is the familiar one: from , multiplying both sides by gives .   "
},
{
  "id": "eg-trace-transformation",
  "level": "2",
  "url": "sec-matrix-of-transformation.html#eg-trace-transformation",
  "type": "Example",
  "number": "7.46",
  "title": "The Trace as a Transformation.",
  "body": " The Trace as a Transformation   The trace of a square matrix is the sum of its diagonal entries. On it defines the map , where the codomain is itself a vector space, of dimension , with ordered basis .    Show that is a linear transformation.   Describe and find a basis for it. Is one-to-one?   What is the range of ? Is it onto?  Is an isomorphism?  Verify the rank nullity relation for .   Consider the ordered basis of , where has a in position and zeros elsewhere, and the ordered basis of . Find the matrix of the transformation .    Use that matrix to compute through coordinates.    What is the matrix of if the basis of the codomain is changed to ?        (1) For matrices , and a scalar , so respects addition and scalar multiplication and is a linear transformation.   (2) A matrix is in the kernel exactly when its diagonal entries cancel: The three spanning matrices are linearly independent (they occupy different entries), so they form a basis and . Since the kernel contains nonzero vectors for instance  the transformation is NOT one-to-one (compare ).   (3) Every real number is a trace: for any , Hence the range is all of and is onto.   (4) No. An isomorphism must be one-to-one and onto ( ), and by (2) the trace is not one-to-one. (No transformation could be an isomorphism: the dimensions and do not match.)   (5) From (2) and (3), as the rank nullity relation ( ) predicts.   (6) The strategy is the one of . The coordinate map of identifies with , and the coordinate map of identifies with (the number has the single coordinate ). So the trace corresponds to a matrix transformation .   The transformation and the matrix transformation induced by the coordinate maps.   A commutative square: the trace maps M22 to R across the top, a matrix A maps R4 to R1 across the bottom, and the coordinate maps of the two bases join top to bottom.      \\mathbb{M}_{22}  \\mathbb{R}  \\mathbb{R}^4  \\mathbb{R}^1    \\operatorname{tr}     [\\,\\cdot\\,]_{\\mathcal{B}}     [\\,\\cdot\\,]_{\\{1\\}}     A  \\text{matrix transformation}                 We transform the basis elements of the domain and read each output in the basis of : Each column of the matrix is the coordinate vector of one output, which here is a single number, so the matrix of the transformation is the row   At the level of the ordered basis, the trace sends to . In coordinates, the four standard basis columns of go to the four columns , which side by side are the matrix :   The action of on the ordered basis and the corresponding matrix .   A square in which the trace carries M11, M12, M21, M22 to 1, 0, 0, 1, while A carries the four standard basis columns of R4 to the one-entry columns 1, 0, 0, 1.       M_{11}  M_{12}  M_{21}  M_{22}    1  0  0  1      1  0  0  0    0  1  0  0    0  0  1  0    0  0  0  1      1    0    0    1        [\\,\\cdot\\,]_{\\mathcal{B}}        [\\,\\cdot\\,]_{\\{1\\}}     \\operatorname{tr}     A                     The corresponding matrix transformation tells the same story as (2) and (3) in the language of pivots: has a pivot in its only row, so it is onto, but it cannot have a pivot in every one of its four columns, so it is not one-to-one ( ).   (7) In the basis , which agrees with computing the trace directly: . This is the path down, across and up in : take coordinates, multiply by , and read the result as a real number.   (8) With respect to the basis of , a real number has coordinate , since . Each entry of the matrix is now the -coordinate of the corresponding output: As in , changing a basis of the codomain changes the rows of the matrix without changing the transformation itself. Here the only row is multiplied by ; there each new row is a linear combination of the old rows.   "
},
{
  "id": "eg-p2-change-of-basis",
  "level": "2",
  "url": "sec-matrix-of-transformation.html#eg-p2-change-of-basis",
  "type": "Example",
  "number": "7.49",
  "title": "A Change of Basis in <span class=\"process-math\">\\(\\mathbb{P}_2\\)<\/span>.",
  "body": " A Change of Basis in   Consider the standard ordered basis of and the set     Show that is a basis of .   Find the change-of-basis matrix , which converts -coordinates into -coordinates.    Find the coordinates of relative to the basis .        (1) Since ( ), it is enough to show that the three polynomials are linearly independent. Suppose that is, Comparing coefficients gives , then forces , and then forces . Only the trivial combination produces the zero polynomial, so is linearly independent and hence a basis of .   (2) The easy direction is the other one: each element of is already written in terms of , so reading off coordinates columnwise, The matrix we want is its inverse, , by . Row reducing to would produce it, as in . Here we can also find it directly, by expressing each element of in the basis : so that In the language of this section, is the matrix of the identity transformation with respect to the basis of the domain and the basis of the codomain: the transformation does nothing, and the matrix only translates between the two coordinate systems.   The identity transformation of and the matrix transformation induced by the coordinate maps of and .   A commutative square: the identity maps P2 to P2 across the top, the change of basis matrix maps R3 to R3 across the bottom, and the coordinate maps of B1 and B2 join top to bottom.      \\mathbb{P}_2  \\mathbb{P}_2  \\mathbb{R}^3  \\mathbb{R}^3    \\operatorname{id}     [\\,\\cdot\\,]_{\\mathcal{B}_1}     [\\,\\cdot\\,]_{\\mathcal{B}_2}     P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1}  \\text{matrix transformation}                 At the level of the ordered basis , the identity leaves where they are, but their coordinates are taken in on the left and in on the right. The -coordinate vectors of are the columns of :   The identity acting on the ordered basis and the corresponding matrix .   A square in which the identity carries 1, x, x squared to themselves, while the change of basis matrix carries the standard basis columns of R3 to the columns (1,0,0), (-1,1,0), (0,-1,1).       1  x  x^2    1  x  x^2      1  0  0    0  1  0    0  0  1      1  0  0    -1  1  0    0  -1  1       [\\,\\cdot\\,]_{\\mathcal{B}_1}       [\\,\\cdot\\,]_{\\mathcal{B}_2}     \\operatorname{id}     P_{\\mathcal{B}_2 \\leftarrow \\mathcal{B}_1}                      (3) Relative to the coordinates of are read off directly, and the matrix converts them: As a check,    "
},
{
  "id": "sec-superposition",
  "level": "1",
  "url": "sec-superposition.html",
  "type": "Section",
  "number": "7.6",
  "title": "A Plane of Cats: Linear Combinations of Images",
  "body": " A Plane of Cats: Linear Combinations of Images   The definition of a vector space says nothing about columns of numbers, so anything satisfying the axioms of may be added and scaled exactly as vectors in are. We have already seen in that matrices form such a space. In this section we take the two pictures below a cat alive in its box, and the same cat dead in the same box read each one as a single vector, and form linear combinations of them. The two illustrations show Schrödinger's cat , a famous thought experiment created by physicist Erwin Schrödinger in 1935. The physics is deferred to at the end of the section; until then the pictures are simply two matrices.   Nothing here is new mathematics. Every step is scalar multiplication, addition, span, basis, and coordinates, applied in a vector space whose vectors happen to be pictures. That is the point of generalizing: the machinery built for arrows in the plane runs unchanged on a space of dimension four hundred thousand.  Interactive Sage cells appear throughout. Press Evaluate to run one in your browser, or copy the code into the Sage cell server . Each cell is safe to edit and re-run as often as you like; the lines marked # change me are the ones worth experimenting with. The cells on this page share their variables and must be evaluated in order, so run each one as you reach it.    A Picture Is a Vector  Let denote the set of all matrices with real entries. The verification in used nothing about the size , so it applies word for word to any fixed and : is a vector space. Its dimension is , since the matrices with a in position and zeros elsewhere span and are linearly independent: a linear combination is the matrix whose entry is , and that matrix is zero exactly when every is zero.  A grayscale picture is an element of this space. As in , a picture pixels tall and pixels wide is the matrix whose entry is the brightness of the pixel in row and column , on a scale where is black and is white. The two pictures in are pixels tall and pixels wide, so each is a vector in , a space of dimension . Call them    Two vectors in . The two pictures share their box, their label, and their lighting, so the matrices and differ mainly where the cat is.    The alive cat: the matrix .   A grayscale illustration of a cat sitting upright inside a wooden box labelled Schrodinger's Cat, beside a mechanism connected to a container marked with a skull and crossbones     The dead cat: the matrix .   The same box and mechanism in grayscale, with the cat lying motionless on the floor of the box and the container gone      These two vectors are linearly independent. If one were a scalar multiple of the other, say , then the same would have to work at every pixel. The pixel in row and column , in the cat's left eye, has entry and entry , forcing ; the pixel in row and column , on the floor of the box, has entry and the same entry , forcing . No single scalar does both, and reversing the roles of and fails for the same reason. So is a linearly independent set of two vectors in a space of dimension .    Blending the Two Images  The simplest linear combinations of and are the ones a screen can show. For a blend parameter  between and , define The coefficient of is always and the coefficient of is always . These two numbers are nonnegative and add to , so each entry of is a weighted average of the corresponding entries of and and therefore lies between them. Both of those lie between and , so every blend can be displayed exactly as it is computed. No rescaling and no normalization are needed anywhere in this subsection.   The five blends drawn in .     displayed matrix  interpretation      the alive cat      mostly      an equal blend      mostly      the dead cat      The blend at . Only the two ends of the row are pictures of a cat; everything between them is a vector in that happens to be drawable.      The alive cat alone       The alive cat clearly visible with a faint ghost of the lying cat beneath it       Both cats equally faint, the sitting cat and the lying cat overlapping in the same box       The lying cat clearly visible with a faint ghost of the sitting cat above it       The dead cat alone      One parameter with one meaning runs through the whole row: is how far the blend has travelled from towards . The number that appears in the formula, in the caption, and in the pixel arithmetic of the next subsection is the same number every time.    The Arithmetic Behind a Blend  The pictures are made of arithmetic, and the arithmetic is small enough to inspect. Take from each picture the patch around the alive cat's left eye the same corner of the picture magnified in  and average it in blocks down to eight rows and six columns. From the alive cat this gives , and from the dead cat, whose box is empty in that corner, it gives : The eye leaves mottled: the pupil darkens the fourth row to and , and the bright iris below it pushes several entries past . The empty wall leaves a smooth gradient, every row a little lighter than the one above it and every column a little darker than the one to its left.  At both coefficients are , so the blend is the average rounded to integers. Every entry sits halfway between the two originals, which is why the eye in survives the blend at half strength. In the pupil entry lies below the directly above it; in the average, lies below . The contrast, like everything else, has been halved.   The two blocks and their average, magnified so that the individual entries are visible. Each square is one entry, on the same scale as the pictures: would be black and would be white.      A coarse grid of gray squares with a darker patch where the pupil is       The same grid with the dark patch half as pronounced       A coarse grid of gray squares shading smoothly from dark at the top to lighter at the bottom      Enter the two blocks in Sage. The helper show_pictures defined here draws each matrix the way is drawn, with vmin=0, vmax=255 pinning the ends of the scale so that a given number always produces the same shade.   Now put the blend parameter under your own control. The cell below draws for whatever you choose with the slider, prints the two coefficients, and reports the largest and smallest entry of the result. The variable is called lam because lambda is a reserved word in Python. Drag from one end to the other and watch one cat fade into the other.   One experiment is worth running in the cell above: change the slider range from slider(0, 1, 0.05, ...) to slider(-1, 2, 0.05, ...) and drag past and . The two coefficients still add to , but one of them is now negative, so one picture is being subtracted from the other and the printed range no longer stays between and . The drawing fails silently: every entry below is drawn as black and every entry above as white, so whole regions collapse to a single shade with nothing to announce that it happened. The vector exists for every real . It is only the drawing that fails.    From Blends to Span  That experiment separates three sets of pictures, each larger than the last. The blends themselves are the line segment whose endpoints are and . Letting be any real number gives the whole line through and , the combinations whose coefficients still satisfy . Dropping that condition too, and letting the two coefficients vary independently, gives everything: by , is a subspace of , and since is linearly independent it is a basis for . So is a two-dimensional subspace of a space of dimension : a plane of cats, sitting inside an enormous space of pictures. The five pictures we displayed occupy a segment of one line in that plane.  Two dimensions means two coordinates. With , the coordinate vector of in the sense of is and by no other pair of scalars produces the same picture. The coordinate mapping is an isomorphism from to , so by the plane of cats is  for every purpose that involves adding and scaling. Carrying the three sets of pictures across that isomorphism turns each one into a familiar subset of , as in : the blends become the segment joining to , the combinations with become the whole line through those two points, and becomes all of . Everything on the right-hand side of that correspondence is a picture you could have drawn in a first course; the isomorphism is what lets us reason about a space of dimension by drawing in the plane.   The three sets of pictures carried over to by the coordinate isomorphism , taken with respect to the basis . The live cat sits at and the dead cat at ; each set below contains the one before it.    The blends: the segment where and .          blends     [A]_\\mathcal{B}     [D]_\\mathcal{B}                 The line , where the coefficients still sum to one.          x+y=1        x negative  y negative                 All of : the coefficients vary independently, filling the plane.         W \\cong \\mathbb{R}^2            [X]_\\mathcal{B}                   The cell below reports, for coefficients of your choosing, the range of entries in and whether a screen could show it. Only the first of the three combinations it runs is a blend; the second is a legitimate vector of that exaggerates the difference between the two pictures instead of interpolating between them, and the third leaves the displayable range entirely. Watch what a screen does with each.    Do Displayable Pictures Form a Subspace?   Only some of the vectors in can be put on a screen, and it is worth saying what that means in the language of this chapter. Consider the set of pictures a screen can show. Is a subspace of ?    No. contains but not , so it fails closure under scalar multiplication, and it contains and but not : the brightest entries of the two pictures are and , and their sum is far outside the range. It is a bounded box inside the vector space, not a subspace of it. The vector space is the larger, simpler object: the arithmetic is unrestricted, and only the last step looking at the answer requires the entries to be in range. Blends are exactly the combinations for which that last step is free.      Average and Difference  A plane has more than one basis, and a second one is worth having here because its vectors mean something about images. Set The average  is the middle picture of , the blend at . The difference  records where the two pictures disagree: its entries are close to zero on the box, the label, and the lighting, which the two pictures very nearly share, and they are largest where a cat is. Its entries run from to , so it is not itself displayable: it is negative wherever the dead picture is the brighter of the two. For that reason shows , where is the matrix of all ones; mid-gray then marks the pixels where the two pictures agree.   The difference , shifted by so that it can be displayed: mid-gray marks the pixels where the two pictures agree, and the departures from mid-gray are exactly where they do not. The box and the label nearly cancel, leaving a faint outline; the two cats do not cancel at all.   An almost uniformly gray picture in which the box and its label survive only as a faint outline, while two ghostly cats remain visible, one sitting and one lying    Adding and subtracting the two definitions recovers the original pictures, so each of and lies in the span of the other. Hence is a second basis for the same plane . Substituting these expressions into a blend gives Read in this basis, the row of pictures in does one thing only: the average component stays fixed at while the difference coefficient slides from down to . At the difference coefficient is , and the blend is exactly the average.   The same plane, still drawn in -coordinates, with each of its two bases marked. Changing basis moves no picture at all; it changes only the pair of arrows used to reach one.    The basis . Its vectors point along the coordinate axes, and the blends run from the tip of one to the tip of the other.            A     D                  The basis . Its vectors point along the diagonals instead, and the blend line becomes one point and one direction.            M     \\Delta     A     D    A = M + \\Delta  D = M - \\Delta                     The same substitution works for any vector of , not just a blend. For , which is the change of basis of made explicit: This satisfies , so the return trip is : halving the sum and difference of the -coordinates recovers and . puts the two descriptions of the same picture side by side.   One vector , two bases.    basis  expansion of  coordinate vector               The picture has not changed; only its coordinates have, because the basis has. The alive cat is a basis vector of and has coordinates there, while in its coordinates are : a picture that is one basis vector in one basis is an even combination of both in the other. Being a combination of two things is not a property of the vector. It is a property of the vector together with the basis you chose to describe it, exactly as a vector in has no coordinates until a basis is named.  The cell below builds and out of the blocks, checks that really does convert coordinates, and draws both. The second picture needs the shift used in .   The checks compare computed quantities with the ones they should equal by measuring how far apart they are, rather than asking whether they are equal on the nose. Floating point arithmetic rounds at every step, so == can report False for two quantities that differ only in the sixteenth digit; the mathematics is exact even when the arithmetic is not. Change x and y and evaluate again: the coordinates change in both bases, and every check still passes.    An Optional Connection to Quantum Mechanics  Everything above is finished linear algebra, and none of what follows is needed for any of it. But the pictures were chosen for a reason, and the word for a linear combination of states in physics is worth meeting once.   For the Interested Reader  Quantum mechanics describes a system that can be found in either of two states by a linear combination of those states, called a superposition . Writing the two states as our two matrices, it would take the form . The resemblance to is real but limited. There the coefficients are amplitudes , generally complex numbers subject to , and when the two states form an orthonormal basis their squared magnitudes and are the probabilities of the two outcomes of a measurement. The blends in this section are classical linear combinations of two images, not representations of quantum states.    This Is Not What a Superposition Really Is  Any picture of a superposition is a depiction, and the depiction will not be accurate: superposition has no faithful classical picture. The blends above are worth drawing because they show linear combinations, not because they show physics. We refer the interested reader to the following lecture by Richard Feynman on quantum mechanical behavior.   Richard Feynman lecturing on quantum mechanical behavior.     Three differences are worth stating plainly.      The real state space is complex. Quantum states are vectors in a complex vector space, so the amplitudes are complex numbers. All ten axioms of hold with in place of , and everything in this chapter carries over unchanged. Keeping the coefficients real, as we did, keeps the pictures drawable; what it leaves out is the phase a complex amplitude carries, and the interference that comes with it.     A superposition is not a blurred picture. Opening the box produces one cat or the other, never the blend in the middle of . A faded picture depicts the coefficients, not what anyone would see.     Adding pictures is not adding states. Averaging two pictures is a statement about brightness, and nothing physical happens when it is done. The combination means what it means here only because we declared these two pictures to stand for the two states; what you are looking at is a picture of and , not of light leaving a box.     What survives the caveats is the part this chapter is about. Two objects that are not columns of numbers two photographs, or two quantum states can be added and scaled, and once that is granted, span, linear independence, basis, dimension, coordinates, and change of basis all apply without a word of modification. That is what the axioms of bought us.   "
},
{
  "id": "sec-superposition-2-1",
  "level": "2",
  "url": "sec-superposition.html#sec-superposition-2-1",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Schrödinger's cat "
},
{
  "id": "sec-superposition-2-3",
  "level": "2",
  "url": "sec-superposition.html#sec-superposition-2-3",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Sage cells Evaluate "
},
{
  "id": "fig-cat-basis",
  "level": "2",
  "url": "sec-superposition.html#fig-cat-basis",
  "type": "Figure",
  "number": "7.52",
  "title": "",
  "body": " Two vectors in . The two pictures share their box, their label, and their lighting, so the matrices and differ mainly where the cat is.    The alive cat: the matrix .   A grayscale illustration of a cat sitting upright inside a wooden box labelled Schrodinger's Cat, beside a mechanism connected to a container marked with a skull and crossbones     The dead cat: the matrix .   The same box and mechanism in grayscale, with the cat lying motionless on the floor of the box and the container gone     "
},
{
  "id": "p-cat-blend",
  "level": "2",
  "url": "sec-superposition.html#p-cat-blend",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "blend parameter "
},
{
  "id": "tab-cat-blends",
  "level": "2",
  "url": "sec-superposition.html#tab-cat-blends",
  "type": "Table",
  "number": "7.53",
  "title": "The five blends drawn in Figure 7.54.",
  "body": " The five blends drawn in .     displayed matrix  interpretation      the alive cat      mostly      an equal blend      mostly      the dead cat    "
},
{
  "id": "fig-cat-blend",
  "level": "2",
  "url": "sec-superposition.html#fig-cat-blend",
  "type": "Figure",
  "number": "7.54",
  "title": "",
  "body": " The blend at . Only the two ends of the row are pictures of a cat; everything between them is a vector in that happens to be drawable.      The alive cat alone       The alive cat clearly visible with a faint ghost of the lying cat beneath it       Both cats equally faint, the sitting cat and the lying cat overlapping in the same box       The lying cat clearly visible with a faint ghost of the sitting cat above it       The dead cat alone     "
},
{
  "id": "fig-cat-blocks",
  "level": "2",
  "url": "sec-superposition.html#fig-cat-blocks",
  "type": "Figure",
  "number": "7.55",
  "title": "",
  "body": " The two blocks and their average, magnified so that the individual entries are visible. Each square is one entry, on the same scale as the pictures: would be black and would be white.      A coarse grid of gray squares with a darker patch where the pupil is       The same grid with the dark patch half as pronounced       A coarse grid of gray squares shading smoothly from dark at the top to lighter at the bottom     "
},
{
  "id": "fig-cats-coordinates",
  "level": "2",
  "url": "sec-superposition.html#fig-cats-coordinates",
  "type": "Figure",
  "number": "7.56",
  "title": "",
  "body": " The three sets of pictures carried over to by the coordinate isomorphism , taken with respect to the basis . The live cat sits at and the dead cat at ; each set below contains the one before it.    The blends: the segment where and .          blends     [A]_\\mathcal{B}     [D]_\\mathcal{B}                 The line , where the coefficients still sum to one.          x+y=1        x negative  y negative                 All of : the coefficients vary independently, filling the plane.         W \\cong \\mathbb{R}^2            [X]_\\mathcal{B}                  "
},
{
  "id": "rem-superposition-not-subspace",
  "level": "2",
  "url": "sec-superposition.html#rem-superposition-not-subspace",
  "type": "Question",
  "number": "7.57",
  "title": "Do Displayable Pictures Form a Subspace?",
  "body": " Do Displayable Pictures Form a Subspace?   Only some of the vectors in can be put on a screen, and it is worth saying what that means in the language of this chapter. Consider the set of pictures a screen can show. Is a subspace of ?    No. contains but not , so it fails closure under scalar multiplication, and it contains and but not : the brightest entries of the two pictures are and , and their sum is far outside the range. It is a bounded box inside the vector space, not a subspace of it. The vector space is the larger, simpler object: the arithmetic is unrestricted, and only the last step looking at the answer requires the entries to be in range. Blends are exactly the combinations for which that last step is free.   "
},
{
  "id": "p-average-difference",
  "level": "2",
  "url": "sec-superposition.html#p-average-difference",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "average difference "
},
{
  "id": "fig-cat-difference",
  "level": "2",
  "url": "sec-superposition.html#fig-cat-difference",
  "type": "Figure",
  "number": "7.58",
  "title": "",
  "body": " The difference , shifted by so that it can be displayed: mid-gray marks the pixels where the two pictures agree, and the departures from mid-gray are exactly where they do not. The box and the label nearly cancel, leaving a faint outline; the two cats do not cancel at all.   An almost uniformly gray picture in which the box and its label survive only as a faint outline, while two ghostly cats remain visible, one sitting and one lying   "
},
{
  "id": "fig-cats-two-bases",
  "level": "2",
  "url": "sec-superposition.html#fig-cats-two-bases",
  "type": "Figure",
  "number": "7.59",
  "title": "",
  "body": " The same plane, still drawn in -coordinates, with each of its two bases marked. Changing basis moves no picture at all; it changes only the pair of arrows used to reach one.    The basis . Its vectors point along the coordinate axes, and the blends run from the tip of one to the tip of the other.            A     D                  The basis . Its vectors point along the diagonals instead, and the blend line becomes one point and one direction.            M     \\Delta     A     D    A = M + \\Delta  D = M - \\Delta                    "
},
{
  "id": "tab-cat-coordinates",
  "level": "2",
  "url": "sec-superposition.html#tab-cat-coordinates",
  "type": "Table",
  "number": "7.60",
  "title": "One vector <span class=\"process-math\">\\(X\\text{,}\\)<\/span> two bases.",
  "body": " One vector , two bases.    basis  expansion of  coordinate vector              "
},
{
  "id": "rem-superposition-quantum",
  "level": "2",
  "url": "sec-superposition.html#rem-superposition-quantum",
  "type": "Remark",
  "number": "7.61",
  "title": "For the Interested Reader.",
  "body": " For the Interested Reader  Quantum mechanics describes a system that can be found in either of two states by a linear combination of those states, called a superposition . Writing the two states as our two matrices, it would take the form . The resemblance to is real but limited. There the coefficients are amplitudes , generally complex numbers subject to , and when the two states form an orthonormal basis their squared magnitudes and are the probabilities of the two outcomes of a measurement. The blends in this section are classical linear combinations of two images, not representations of quantum states.  "
},
{
  "id": "rem-superposition-disclaimer",
  "level": "2",
  "url": "sec-superposition.html#rem-superposition-disclaimer",
  "type": "Remark",
  "number": "7.62",
  "title": "This Is Not What a Superposition Really Is.",
  "body": " This Is Not What a Superposition Really Is  Any picture of a superposition is a depiction, and the depiction will not be accurate: superposition has no faithful classical picture. The blends above are worth drawing because they show linear combinations, not because they show physics. We refer the interested reader to the following lecture by Richard Feynman on quantum mechanical behavior.   Richard Feynman lecturing on quantum mechanical behavior.    "
},
{
  "id": "subsec-superposition-quantum-6",
  "level": "2",
  "url": "sec-superposition.html#subsec-superposition-quantum-6",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "The real state space is complex. A superposition is not a blurred picture. Adding pictures is not adding states. "
},
{
  "id": "sec-recognition",
  "level": "1",
  "url": "sec-recognition.html",
  "type": "Section",
  "number": "7.7",
  "title": "Finding the Cat: A First Look at Image Recognition",
  "body": " Finding the Cat: A First Look at Image Recognition   In we did arithmetic to pictures ( ), and in we added and scaled them ( ). This section puts that arithmetic to work on a question of a new kind: given a small patch of pixels, decide whether it was cut from the corner of the box where the cat's eye is, or from the same corner of the other photograph, where there is nothing but wall ( ). The machine built here to decide it will not be clever. It will subtract, square, add, and compare and that will be enough to recognize the eye through camera grain that all but buries it.   The two photographs the machine must tell apart, with the cut marked on each. The outlined rectangle occupies the same place in both columns to and rows to of the grid of pixels and the faint lines inside it divide it into the array of blocks whose averages are the entries of the matrix. In that rectangle holds the cat's left eye; in the cat has left the corner and the very same rectangle holds nothing but wall.    The alive cat: the marked block is , and the eye is in it.   A grayscale illustration of a cat sitting upright inside a wooden box labelled Schrodinger's Cat, beside a mechanism connected to a container marked with a skull and crossbones; a red rectangle labelled A nought, ruled into a grid of small blocks, outlines the cat's left eye     The dead cat: the same block is , and it is bare wall.   The same box and mechanism in grayscale, with the cat lying motionless on the floor of the box and the container gone; a red rectangle labelled D nought, in the same position as before and ruled into the same grid, outlines an empty stretch of the back wall      Everything is built from tools already on the table: pictures as vectors and averages of pictures from , coordinates ( ), linear transformations ( ), and one import from the chapter on determinants: the dot product ( ). The result is a first step, not a finished subject, and the section ends with the failures as well as the successes. The failures are the more instructive half.  As in , interactive Sage cells appear throughout, the cells on this page share their variables, and each should be evaluated as you reach it. The lines marked # change me are the ones worth experimenting with. Each cell is also described in words, so that the argument can be followed with no cell evaluated at all.  A handful of symbols carry the whole story, and each is defined where it first appears. collects them in one place to return to.   The symbols of this section.    symbol  meaning     the clean cat-corner patch     the clean empty-corner patch     the two references the classifier is currently using     an incoming picture, to be classified     the midpoint of the two references     the discriminating direction, or weight picture     the weight picture scaled to length     the threshold     the average of a pile of photographs a prototype     a disturbance added to a picture     the parts of along and perpendicular to     the all-ones picture     the angle between two pictures       The Distance Between Two Pictures  Recognition, as this section practices it, is comparison: the machine remembers what each corner looks like and asks which memory the new patch resembles more. So the first thing needed is a number that measures how far apart two pictures are. The dot product of was stated in , but its formula multiply matching coordinates, add never uses the fact that there are three of them. Word for word, the same recipe runs on any number of coordinates, and a picture in , read through its pixel entries, has coordinates to offer it.  It is worth naming what is being used here. Reading a picture through its pixel entries listing them in a fixed order, say row by row is the coordinate map of taken with respect to the pixel basis  of , and that map is an isomorphism By , then, and are the same space wearing different clothes: a photograph is a vector in that happens to be printed in a rectangle. So the definition that follows invents nothing. It is the dot product we already have on , carried back to pictures along that isomorphism which is also why every fact proved about it in remains true here.   Dot Product, Length, and Distance for Pictures   For pictures and in , the dot product , the length , and the distance are     Unwinding the last of these gives the comparison rule in its most concrete form, the one the machine will actually execute: Subtract the two pictures pixel by pixel, square each difference, add up the squares, take the square root. It is the root-sum-square of the disagreements at corresponding pixels, and nothing more.  Two properties can be read directly off the formula and will be used without comment: the dot product is symmetric, , and it is linear in each argument, so that expressions like and expand exactly as ordinary products do. One consequence is worth displaying now, because it will be used twice: Two more consequences give the distance its meaning. Since is a sum of squares, it is zero exactly when every term is zero: the distance between two pictures is precisely when they agree at every pixel. And , so scaling a picture by scales its length by .  Try on a example. Although the pictures are matrices, we can regard them as points in , with one coordinate for each pixel. Their difference is Therefore, Since only two coordinates differ, this is precisely the Pythagorean theorem applied to a - - right triangle inside the four-dimensional space of pictures.  The pictures this section will recognize are the two blocks of : the patch around the alive cat's left eye, and the patch cut from the same corner of the dead-cat photograph, where the wall is bare the rectangle marked in . Enter them, together with a labelled version of the drawing helper from that section and the distance just defined. The cell prints the distance between the two corners and draws them side by side, each panel titled. Every later cell on this page depends on the names defined here, so evaluate this cell first and evaluate it again if you reload the page or return after a long pause, since either starts a fresh session that has forgotten them.   The two corners sit units apart. That one number is the yardstick for everything that follows: it is the distance a patch would have to travel to go from being one corner to being the other, and every verdict the machine renders will amount to asking which side of that journey a patch is on.   Whose Coordinates Does the Distance Use?   The formula in reads a picture through its pixel entries its coordinates with respect to the pixel basis  of . But showed the same picture wearing different coordinates in a different basis. If we computed the same formula from those coordinates instead, would we get the same length?    No. Inside the plane of cats of , the picture has -coordinates , whose formula gives , and -coordinates , whose formula gives ; and the pixel entries of the photograph itself give yet a third, vastly larger number. The formula does not read the vector; it reads the list of coordinates it is handed, so the number it returns depends on which basis produced that list. Stated carefully, a length comes from a choice of measurement rather than from a choice of basis. The formula of is one such choice, known as the Frobenius inner product on ; the pixel basis is orthonormal for it, and so is any other orthonormal basis, all of which return the same length. An arbitrary basis such as or above does not. Orthonormal bases are a subject of a later chapter; here it is enough to fix one basis and never move. Throughout this section that basis is fixed once and for all: the pixel basis, one coordinate per pixel, which is also exactly the choice under which agrees with in .     What Else Rides Across  The dot product is not a special case. Any notion that settles by a formula in the coordinates of a vector not only the dot product, but perpendicularity and angle as well rides to pictures along the isomorphism of in exactly the way has just carried it: read the picture through its pixel entries and run the formula. This section will cash that promise twice more, once for perpendicular pictures in and once for the angle between two pictures in .     Recognition by Nearest Reference  The machine can now be stated in one sentence.   The Nearest-Reference Rule   Fix reference pictures  and , each carrying a label. Given a new picture , compute and , and assign the label of the nearer reference. If the two distances are equal, the rule declines to answer.    Take with the label cat and with the label empty wall , and test the rule first on pictures whose right answer we can feel: the blends , as in . No computer is needed, because both distances collapse by algebra. Since and , the scaling property of the length gives for . The rule therefore says cat for every , says empty wall for every , and falls exactly silent at , where the blend really is halfway to being either thing. Its first verdicts are the sensible ones.   Dragging the slider draws the blend and reports the two distances. Below the cat corner is nearer and the verdict is cat ; above it the verdict flips; at the two distances print the same number and the rule declines, exactly as the algebra promised.  Blends are a tame test: they live on the line segment joining the two references, drawn in coordinates in . A real second photograph of either corner would not. Sensors add grain each pixel arrives a little brighter or darker than the scene, by an amount that differs from shot to shot. Model it in the simplest way: each pixel receives its own random error, independent of the others, with mean and standard deviation gray levels. A new photograph of the cat corner is then , where is a picture of pure noise, and since gray levels below or above do not exist, the few pixels the grain pushes outside that range are clipped back to it. The cell below manufactures such photographs, with grain of a size you control, and scores the rule on two hundred of them.   Where Probability Is Needed, and Where It Is Not  This section uses probability at two different depths, and it is worth marking which is which before the grain arrives. The shallow use is everywhere and asks nothing: grain is modelled as an error at each pixel, independent of the others, with mean and standard deviation , and experiments are scored by counting how many verdicts out of a few hundred came out right. Those two phrases are the whole of what is needed to read the main line of the section. The deep use distributions, the normal curve, the law of large numbers, the central limit theorem is confined to the starred subsection and to two footnotes, and , each of which names the theorem doing the work rather than assuming it. Nothing later in the book depends on any of it.    At sigma = 25 the rule is nearly perfect, and that should be more surprising than it looks. Grain of that size moves a shot about units farther than the that separate the two corners in the first place. The number is the typical size of the displacement, not its exact value in every shot: each photograph lands a little nearer or a little farther, and only the average behaviour is pinned down by . A typical grainy photograph of the eye ends up farther from than the empty corner is, and the rule still sorts them correctly. Why the verdicts survive a displacement larger than the gap between the classes is the central fact of the whole section, and it comes out of the next subsection in a single line.    The Score and the Decision Boundary  The rule as stated computes two distances and compares them. Expanding both with the identity shows that it is secretly doing something simpler. The picture is closer to than to exactly when , that is, when The common term cancels from both sides, leaving the weighted comparison . The length of has not dropped out of the verdict, though: scaling scales as well, and will watch exactly that change a verdict.  Two pictures built from the references turn that inequality into geometry. Let be the midpoint of the two references and the discriminating direction that runs from to . Since , the inequality above reads , or, with everything on one side, Define the score of a picture to be that quantity, The rule says cat when the score is positive, empty wall when it is negative, and nothing when it is zero.  The score measures the incoming picture from the midpoint , in the single direction that points from the empty-wall reference toward the cat reference. Its sign says which side of the midpoint lies on. The set where the pictures equidistant from both references, which the rule refuses to judge is the flat through perpendicular to , the decision boundary that cuts picture space into a cat side and an empty side.  Multiplying out puts the same score in the form a machine would store: Everything the machine will ever decide is contained in one picture and one number: the weight picture  The name comes from the role the entries of play in the sum. Written out, the score is , so each entry is the weight attached to pixel : how much that pixel's brightness counts toward the verdict, and in which direction positive entries vote cat , negative ones vote empty wall , and near-zero entries are ignored. and the threshold  . The two references themselves score placed symmetrically on either side of the boundary, each at the same distance from it. They are not the ends of the scale, however: a picture farther out along than scores higher than does, and scores lie anywhere on the number line. For our references and the numbers are concrete. The squared lengths are and , so , and while .  The map is a linear transformation from to in the sense of , because the dot product is linear in its first argument; the score differs from it only by the constant . Only is a linear transformation. The score is not one unless , since a linear transformation must send the zero picture to and . A linear transformation followed by the addition of a constant is called affine . The distinction costs nothing below, because every claim made about how the score changes is a claim about , and the constant cancels out of differences. Linearity is not a spectator here it is why the blends of the previous subsection behaved so cleanly: along the segment from to the score varies linearly with , , sliding at constant speed from to and crossing zero at exactly .   Every Linear Verdict Is a Weight Picture   Let be any linear transformation. Then there is exactly one picture with for every , namely the picture whose entry is , where is the pixel basis.    Every picture is a linear combination of the pixel basis, , so linearity of gives Let be the picture with entries . The sum on the right is then , which is by . For uniqueness, suppose for every . Feeding the machine a single lit pixel, , gives , and this at every says .    So the weight picture is not an accident of the construction. Every one-neuron verdict that is linear in the incoming picture is a dot product against some picture, however its weights were arrived at by subtracting two references, by training on a million examples, or by guessing and the theorem even says how to extract that picture from a machine that will not say what is inside it: light up one pixel at a time and record what it reports. The matrix of in the pixel basis, written down in the next paragraph, is exactly the entries of laid out in a row.  As the trace did in , the transformation has a matrix with respect to the pixel basis: the row that lists the weights. Because , that row is not the zero row, so has rank , and gives . The kernel is where the machine's blindness lives. If lies in it, then adding to any picture leaves the verdict untouched: Note what this does and does not say. A picture in need not have score zero itself; what is zero is the change it causes. So is the -dimensional space of directions of change the classifier cannot detect, and recognition, for this machine, is one linear transformation followed by one comparison.   The Boundary Comes in Parallel Copies  The boundary is one member of a family. Fix a number and a picture with . Then exactly when , that is, exactly when lies in . So each set is the translate a parallel copy of the boundary , one copy for every real number, stacked through picture space like the pages of a book. The blend line cuts through them at constant speed, and that is the whole geometric content of . The picture stands perpendicular to every page, in the sense makes precise.   The weight picture itself is worth looking at, and it is an old friend: for these references, is exactly twice the difference picture  of . Its entries are near zero along the wall and the lighting that the two corners share, and largest in size at the eye, where they disagree (compare ). The machine was never told where to look. Subtracting the two references built its attention for it: shared background cancels, and whatever remains is precisely what distinguishes the classes. The cell below draws , shifted to mid-gray for display exactly as was, and confirms the scores.   The cell prints , the symmetric scores , a score of exactly at the midpoint, and a blend score matching the linear prediction. The drawing shows against a mid-gray background standing for zero: featureless where the two corners agree, and bright and dark only where the eye is.  Read for an arbitrary rather than one in the kernel, that same line settles the surprise left hanging by the grain. For any disturbance whatever, so the verdict on differs from the verdict on only through the single number never through the size of . Grain is a picture whose entries have no relationship to : in the sum the positive and negative contributions arrive in comparable amounts and largely cancel, so grain can move a shot units while barely touching the score. The distance saw an enormous displacement; the score, which is all that decides, saw almost none. A far shorter disturbance aimed squarely along would do what the grain could not. is the whole story in two dimensions.   What the classifier actually watches. The boundary is the flat through the midpoint perpendicular to . A long disturbance that runs nearly along the boundary changes the score hardly at all; a much shorter one aimed along carries the picture across it. Only the part of the movement in the -direction counts.   A two-dimensional schematic: a vertical decision boundary line with the empty-wall region on the left and the cat region on the right; the references Q and P sit symmetrically on either side with their midpoint M on the line; an arrow labelled W runs from Q to P perpendicular to the line; a long arrow from P runs nearly parallel to the boundary and stays on the cat side; a shorter arrow from P aimed back along W crosses the boundary into the empty-wall side        s(X) negative:  empty wall     s(X) positive:  cat     s(X)=0        Q  P  M     W = P - Q     grain G : long,  but G \\cdot W small     dimming: short,  but aimed along W                     One Neuron  An object that multiplies its inputs by fixed weights, adds, subtracts a threshold, and reports only the sign has a name: it is an artificial neuron , and a machine made of exactly one of them is the perceptron , proposed in 1958 as a model of how a nerve cell might decide. Frank Rosenblatt built the first one at the Cornell Aeronautical Laboratory; its intended application was, from the beginning, recognizing images. A modern image recognizer is millions of these composed in layers, with two upgrades: the weights are not obtained by averaging two references but adjusted step by step to reduce error on examples, and a simple nonlinear function is applied between layers necessarily, since applying one linear transformation after another yields a transformation that is again linear, so that without the nonlinearity a whole stack of layers could do no more than one neuron pretending to be many. The scale is new; the arithmetic inside is the arithmetic of this section.  The blindness scales too. A layer of neurons is a linear transformation followed by thresholds, and applying to each of its outputs shows that its matrix in the pixel basis has the weight pictures as its rows. then forces the kernel of that transformation to have dimension at least : no matter how the weights are trained, at least dimensions of change stay invisible to the entire layer, and will identify them as the pictures perpendicular to all weight pictures at once.     Perpendicular Pictures and What the Score Ignores  Two facts from the last subsection were stated and left standing. The kernel of has dimension , a number with no meaning attached to it yet. And grain that moves a shot units barely disturbs a score whose whole scale is . One idea settles both, and it is the one promised in .  In , fixes the angle between two nonzero vectors by , so says : the two vectors meet at a right angle. That condition is a statement about a number computed from coordinates, and nothing else, so it rides to pictures exactly as the dot product itself did.   Perpendicular Pictures   Two pictures and in are perpendicular when     The zero picture is perpendicular to everything, and no nonzero picture is perpendicular to itself, since . Two consequences follow immediately, and both will be used.   Pythagoras for Pictures  If , then Read with in place of : it becomes , and the middle term is zero by assumption. The - - triangle of the first example of this section was this identity in the case.    The Dot Product Cannot Outrun the Lengths   For all pictures and in , with equality exactly when one of the two pictures is a scalar multiple of the other.    If is the zero picture both sides are and , so assume and set . Expanding by linearity in each argument, The left side is a sum of squares, hence , and , so . Taking square roots gives the inequality. Equality holds exactly when , that is, when is the zero picture, which says .    The inequality is an old one it carries the names of Cauchy and Schwarz and it is the statement that a dot product is largest, for given lengths, when the two pictures point the same way, and shrinks to nothing when they are perpendicular. Everything in the rest of this subsection is that sentence made arithmetic.  Now specialize to the one direction the classifier watches. Since , the picture is scaled to length : same direction, unit length, . For our references , so is the weight picture with every entry divided by that. Given any picture , put so that by construction. The two pieces are perpendicular, by a computation with no idea in it: So every picture splits into a piece pointing along and a piece perpendicular to , and by the split is a right triangle: The last equality is the scaling property again, applied to .  With that in hand the kernel stops being a dimension count and becomes a picture. By the classifier's transformation is , so The -dimensional kernel handed over by is precisely the set of pictures perpendicular to the weight picture. That is what means here: perpendicular directions of change the score cannot see at all, against direction it sees perfectly. Rewriting the fundamental line with the split, only ever reaches the verdict; , however long, is discarded before the comparison is made.  The same split measures how safe a verdict is. says that any picture satisfies , so a picture and any point on the boundary obey and the choice , which does lie on the boundary, attains it. So and the score, divided by , is literally the signed distance from the picture to the decision boundary: carries the side in its sign, and its absolute value is the distance itself. The references sit at units from it, half the that separate them drawn to scale rather than drawn as a suggestion.  Now the surprise of can be answered by counting directions. Grain at moves a shot about units, more than the separating the references, and the verdicts survive anyway. They survive because those units are spread over perpendicular directions and only one of them is wired to the verdict. A grain picture has no relationship to , so its length divides among the directions roughly evenly: of the units, typically some twenty end up in and the remaining or so in , where the score never looks. The score moves by typically a couple of thousand against a scale of and the verdict holds.   says what the grain is giving up. The largest score change a disturbance of length could possibly cause is , and equality requires to be a scalar multiple of . At that ceiling is , nearly three times the needed to flip a reference. A disturbance of exactly the size of the grain, aimed squarely at , would demolish the machine. Grain is not aimed; it is scattered, and scattering is what saves the verdict.  That also says, in advance, what will destroy it: a disturbance that is aimed. Take the all-ones picture of a uniform brightening. Its length is , and so : about percent of 's squared length lies along , where a grain picture puts on average only , about percent, of its own. Only the remaining percent of an exposure change hides in the kernel, against some percent of the grain. This is why, in , twelve gray levels of darkening a disturbance of length , less than half of what the grain inflicted will flip a verdict that units of grain could not.  The cell below dissects one grain sample and the darkening side by side. For each it prints the total length, the single number that the score responds to, the lengths of the two pieces, a numerical check that , and the change the disturbance would make to a score. Then it draws the grain and its two pieces, each shifted to mid-gray for display exactly as was.   The printout for the grain shows a length of the order of the exact figure varies from sample to sample with a couple of dozen units of it along and essentially all the rest perpendicular; the two squared lengths add to the total, as they must. The printout for the darkening shows the opposite habit: of its units, lie along and only perpendicular, and the score change it causes, , already exceeds the that a reference has to spare. The pictures make the same point without numbers. The perpendicular part of the grain is indistinguishable from the grain itself; the part along is a faint ghost of the weight picture, nearly flat against the mid-gray, and it is the only part of the disturbance the machine was ever able to see.    Learning Prototypes from Many Photographs  Everything so far has taken the two references for granted. No recognizer in practice is handed the true, grainless corner to use as one. It is handed photographs several of each thing, every one contaminated and must build its own references out of them. The tool for combining several pictures into one has been in hand since : the average . Before proving anything about it, look at what it does. The cell below photographs the cat corner six times through deliberately brutal grain, sigma = 35 , so that a single photograph is a poor memory, and puts the average of the six beside them.   The three photographs are a mess and no two are the same mess. Their average is visibly calmer, and the printed distances say so numerically: the average of six typically sits about times closer to the true corner than a single shot does. Grain pushes each pixel up or down at random, so at any given pixel the six errors largely cancel. A reference built this way is called a prototype . It is a picture no camera ever took it was computed, not photographed.  Averaging is not merely one way of combining the photographs. In a precise sense it is the best one.   The Average Is the Best Single Reference   Let be pictures in and let be their average. Then for every picture , In particular, the total squared distance from the photographs to is smallest for exactly one picture: .    Write and expand the square with the dot product: Sum over . The middle terms contribute , and the definition of the average says precisely that is the zero picture. What survives is the claimed identity, and since with equality only at , the minimum is at the average and nowhere else.     Pythagoras, Collectively  The proof is in disguise, with one difference worth naming. There the cross term vanished because the two pieces were perpendicular to each other. Here the residual pictures need not be perpendicular to at all no single one of them has to be. What is true is that they sum to the zero picture, so their cross terms cancel collectively , and the squared lengths add exactly as they would for a right triangle. The average is the picture at which the residuals cancel.   The theorem settles one question and leaves another wide open. What it proves is that the average is the unique best single representative of the photographs in the least-squares sense: among all pictures, it and it alone makes the total of the squared distances to the photographs as small as possible. It does not prove that the classifier built from these prototypes has the highest classification accuracy obtainable from the same photographs. That is a different question, about verdicts rather than about distances, and this section does not answer it. It is also worth being plain about what the machine is given. The procedure is supervised : someone hands it photographs already labelled cat or empty wall , and it averages each labelled pile separately. It does not discover that there are two kinds of corner; it is told, and it compresses each told-about pile into one picture.  Nothing in used what and were, so the classifier carries over untouched. Where it once ran on and , it now runs on the two prototypes, with the weight picture and threshold rebuilt from them. The cell below compares the two machines head to head: the nearest-reference rule using a single grainy photograph as its memory of each corner, and the same rule using the prototypes.   The single-photograph machine does markedly worse than the prototype machine, which recovers most of what the grain destroyed. This is the first moment in the book where a machine can fairly be said to learn : shown examples, it compresses them, by nothing deeper than a linear combination with coefficients , into a reference it was never given.   What the Average Is Good For  In this section the average earns its place three ways one proved, one probabilistic, one demonstrated.    It is the best one-picture summary of the pile. This is what proves: if six labelled photographs must be compressed into a single reference, the average is the unique picture minimizing the total squared distance to them any other choice pays the extra . Nothing about verdicts; it is purely a statement about faithful summarization.     It is a denoiser an estimate of the clean corner the machine was never given. Grain pushes each pixel up or down with mean zero, so at every pixel the errors largely cancel: the root-mean-square error of the average of shots is times smaller than that of a single shot, so the average typically lands about times closer to the true corner the improvement the first cell above prints. The here is the additivity of variance, not the central limit theorem. At each pixel the errors are independent with mean and standard deviation the grain model of , one error per pixel per shot so their average has standard deviation , a two-line computation whose whole content is . That exact assumes independent, zero-mean, unclipped errors; grainy() clips to , which biases the average slightly negligibly at , about half a gray level at the darkest pixel, and visibly only for the large of . The version of the same fact is the law of large numbers. It says nothing about the shape of the error distribution; it is purely about its size . The central limit theorem, which concerns shape, appears in . The prototype is a good estimate of , not a provably best one: the theorem is about fitting the photographs the machine was handed, not about recovering the clean picture behind them.     Consequently it repairs the decision boundary, which is why the verdicts improve. The classifier depends on its references only through and : noisy references mean a corrupted and a misplaced boundary, while references closer to the true corners mean a boundary closer to the one built from and themselves. That is what the head-to-head comparison demonstrates.   The footnote to lives in the gap between the last two items: closest to the truth in least squares provably gives the best summary, and in the experiment gives better verdicts, but it does not prove that no other reference choice could classify the same photographs better still. The honest slogan is that the average is the best memory, not provably the best judge and a better memory happens to make a better judge.   collects the whole story in one picture: how the machine decides, how its accuracy is measured, and what such a measurement does and does not establish.   From image to accuracy: the decision rule, the test procedure, and the meaning of the result. The starred branch is the optional one, and the branch colors are the book's own olive for the rule, goldenrod for the testing, maroon for what the testing does and does not settle. Open the full-screen map in a new tab    A mind map with three branches. Branch one, how the machine decides: store the cat prototype P and wall prototype Q, prepare the decision rule with W equal to P minus Q and M equal to the midpoint of P and Q, receive a new image X, compute the score s of X as X minus M dot W, equivalent to choosing the nearer reference, and use the sign of the score: positive means cat, negative means empty wall, zero means undecided. Branch two, how accuracy is tested: use training images to build P and Q, prepare new labeled test images not used to build the prototypes, apply the same decision rule to every test image, compare each verdict with its true label as correct or incorrect, and report test accuracy as correct verdicts over total verdicts, giving both classifiers the same test set for a fair comparison; this branch is starred as optional, because it leans on a few ideas from probability that the book does not develop. Branch three, what the result establishes: it estimates accuracy under the chosen noise model and does not prove that no other classifier could do better       Assessing the Accuracy of the Verdicts*  This subsection is starred: it leans on a few ideas from probability that this book does not develop, and nothing later depends on it. It answers a question the previous subsection deliberately left open. proves that the average is the best representative in the least-squares sense; to assess the classifier's verdicts , we instead apply it to new labelled photographs that were not used to construct the prototypes. If it classifies out of such photographs correctly, then This answers a different question from the theorem: not how faithfully the prototype summarizes its pile, but how often the resulting verdict is right.  For the estimate to be fair, four rules govern the experiment.   Use labelled training photographs to form the cat and wall prototypes.    Create a separate collection of new labelled test photographs, none of which entered the prototypes.    Give exactly the same test photographs to every classifier being compared.    Count the correct verdicts and divide by the number tested.   The head-to-head cell of the previous subsection quietly bent the third rule: it called accuracy twice, and each call manufactured its own random test set, so part of the printed difference is luck of the draw. The cell below repairs this. It builds one balanced test set and evaluates both classifiers on it. Two hundred trials are adequate for a demonstration; two thousand makes the estimate more stable.   The two printed numbers now differ only because the classifiers differ. Be precise about what they establish: the experiment estimates how accurately each particular classifier works on new photographs generated by the chosen noise model , and it can support the claim that the prototype classifier performs better in this experiment. It does not prove that no other possible classifier could do better. For real photographs the same principle applies reserve labelled images that never enter the construction of the prototypes and the test set should include the kinds of variation expected in practice, such as changes in exposure and position, not only synthetic grain.   An Exact Calculation for Gaussian Grain  The clean-reference classifier admits a calculation with no experiment in it at all. Assume the entries of the disturbance are independent normal random variables with mean and standard deviation , and temporarily ignore the clipping of gray levels at and . For a new cat photograph , linearity of the score gives and , a sum of independent normal terms, is itself normal with mean and standard deviation . The verdict is correct exactly when the score is positive, so where is the cumulative distribution function of a standard normal random variable the probability that such a variable falls below the given value. The exactness of this formula leans on the assumption that the grain is Gaussian: a sum of independent normal terms is exactly normal. Real sensor grain is not Gaussian. But the score is a sum of independent contributions, and the central limit theorem the statement that such sums come out approximately normal whatever each contribution looks like, provided each has finite variance and no few of them dominate the total is what makes the formula approximately right anyway. The proviso is met here: the largest weight carries only percent of , the five largest together percent. That robustness, and not the Gaussian special case, is why the normal model here is a mild assumption rather than a fragile one though the approximation is weakest in the tails, which is exactly where the value at lives. An empty-wall photograph gives the same probability, because the two classes sit symmetrically about the decision boundary. draws the calculation: each class of shots piles its scores into a bell curve centered on its reference's score, and the error probability is nothing but the area of the tail that spills across the boundary.   How the scores of grainy shots distribute themselves. Wall shots pile up around and cat shots around , each in a bell curve of width ; a shot is misjudged exactly when its score lands on the wrong side of the boundary, so each shaded tail is the error probability. Doubling the spread from to turns a negligible tail into a tenth of all shots.   Two panels, each showing two bell curves over the score axis: a deep wine curve for wall shots centered at minus 7839 and an olive green curve for cat shots centered at plus 7839, with a dashed vertical decision boundary at score zero. In the left panel, labeled sigma equals 25, the curves are narrow and barely overlap, and each shaded tail crossing the boundary is 0.6 percent of its curve. In the right panel, labeled sigma equals 50, the curves are twice as wide and overlap visibly, and each shaded tail is 10.5 percent of its curve            -7839   0   +7839  score s(X)     boundary s(X) = 0     wall shots     cat shots   \\sigma = 25 : each shaded tail is 0.6% of its curve         -7839   0   +7839  score s(X)     boundary s(X) = 0     wall shots     cat shots   \\sigma = 50 : each shaded tail is 10.5% of its curve                               For the values of this section, and , so the expected accuracy is about percent, which explains the nearly perfect two-hundred-photograph result of . Note also what the formula watches: only the ratio of the separation to the grain the total displacement never appears, which is the central fact of the section restated as a probability. The calculation is exact for the unclipped Gaussian model with clean references. Once the references are themselves noisy learned prototypes, the formula becomes less transparent, and the held-out test experiment above is the clearer choice. puts formula and experiment side by side across the whole range of grain sizes.   The probability of a correct verdict against the grain size . The curve is the exact formula ; each dot is a held-out test of four thousand shots at that grain size, gray levels clipped to as a camera would. The two agree until the grain grows so large that clipping which the formula ignores begins to distort the shots. Even at the machine still beats guessing.   A graph of the probability of a correct verdict, from 0.5 to 1, against grain size sigma from 5 to 100. A smooth olive green curve, labeled exact formula Phi of norm of W over two sigma, starts at 1 for small sigma and descends to about 0.73 at sigma equals 100. Deep wine dots, labeled simulation of 4000 shots each, follow the curve closely until about sigma equals 60 and then drift slightly below it, with an annotation explaining that clipping at 0 and 255 drags real shots below the unclipped formula. A dashed horizontal line at 0.5 is labeled guessing, and an annotation marks the section's cell at sigma equals 25 with accuracy approximately 0.994               20   40   60   80   100   0.5   0.6   0.7   0.8   0.9   1.0  grain size \\sigma (gray levels)  probability of a correct verdict     guessing     exact formula \\Phi(\\| W \\| \/ 2\\sigma)              simulation, 4000 shots each     the section's cell:  \\sigma = 25 , accuracy \\approx 0.994     clipping at 0 and 255  drags real shots below  the unclipped formula                      What the Method Does Not See  Return to the clean references and , so that the numbers are the concrete ones of . The line that saved the verdicts from grain, predicts exactly what will not be survived: a disturbance that pushes every pixel the same way. Underexposing a patch by gray levels adds , where is the all-ones picture, and is simply the sum of the entries of the total brightness of minus the total brightness of : positive because the cat corner is on the whole brighter than the bare wall. Little cancels: of the weights are positive, and the negative ones take back only of the the positive ones contribute, so nearly all the terms push the same way. The score of a darkened eye patch is , which turns negative as soon as . Darken every pixel by twelve gray levels out of a displacement of only units, less than half of what the grain inflicted and the machine calls the cat's eye an empty wall. Turning the exposure down by scaling does the same: crosses zero at , so any shot at less than percent of the original exposure is pronounced catless. The machine that shrugged off grain which buried the picture is undone by a hint of dusk.  A second blindness costs nothing to state and everything in practice. Photograph the eye one column of the patch to the right ten pixels of the photograph, since each entry is the average of a block so that the identical content lands one column over, and the patch moves units away from more than half the distance separating a cat from no cat at all. The verdict happens to survive this once, but the lesson does not improve with luck: the distance compares pixel against pixel by position, and has no way of knowing that two pictures contain the same thing in different places. Try all three failures below; the cell imitates the shift by repeating the left-hand column and dropping the right-hand one, a shift with edge replication rather than new content entering from the left.   The printed table makes the point without the pictures: darkening moves the patch about units and flips the verdict to empty wall ; scaling moves it farther still, about , and flips it too; the one-column shift moves it units, the least of the three, and the verdict holds at cat . Set the darkening beside the grain of : grain moved a shot some units and the verdict survived, while darkening moves it and the verdict falls. Distance moved is not what decides. Only the score is. The shift's lesson is a different one, about position rather than length: the same eye, one column over, is already units from .  The exposure failures are worth a second look, because a repair for one of them is already within reach. Underexposure by scaling, , changed the length of the picture without changing its direction; underexposure by subtraction, , is not a scaling, and turns the picture as well. Length is exactly what the third quantity of divides out: alongside the dot product and the length, that definition fixes the angle between two nonzero vectors of by . Once more the recipe is a formula in coordinates, so it rides to pictures.   The Angle Between Two Pictures   For nonzero pictures and in , the angle between them is the unique with     There is exactly one such because the fraction lies between and , and it lies there because of : the lemma is precisely the statement that this definition is legal. Perpendicular pictures are the case .  Now watch what the angle does to the exposure failures. For any , so : turning the exposure up or down moves a picture along a ray away from the origin, changing its length and not its direction, and the angle never notices. The score, meanwhile, flips at . The same cancellation gives for every , so judging by angle rather than by distance divides out any positive rescaling of the incoming picture exactly what the scaling failure was asking for and it needs nothing that is not already on this page. It makes no such promise for an additive change , which turns a picture as well as stretching it. The angle rule reads: call a cat when . The cell below runs it against the distance rule on all three failures.   The angle rule repairs both exposure failures in the table. The rescaled patch sits at an angle of zero from the cat corner, printed as zero up to rounding, as it must for every . The darkened patch sits degrees from the cat corner against degrees from the empty one, so it too is pronounced cat , where the distance rule called both empty wall. That second success is a fact about this darkening, not a guarantee for additive changes: as grows, turns toward , which sits degrees from but from , so a sufficiently brightened cat patch is called empty wall. Already , whose gray levels are all still valid, is called empty wall by a hair, degrees against (set t = -128 in the failures cell and rerun this one to see it). The angle rule does nothing whatever for the third failure. The one-column shift was never a wrong verdict, and the angle rule returns the same right answer by the same thin margin degrees to the cat corner against to the empty one. Set that beside the angle between the two references themselves, degrees: the eye photographed one column over sits degrees from the eye it actually is, while bare wall sits only degrees from it. Sliding a picture one column over costs nearly as much angle as replacing the cat with a wall. Dividing out scale does not teach a machine where things are.  Each failure names the repair it is waiting for, and each repair exists. One of them has already started here: divides out the overall scale of a picture so that only pattern remains, and it cost nothing but the dot product. Carried through properly, that repair and the practice of measuring pictures along a few well-chosen directions instead of all at once are the business of orthogonality, projections, and least squares the subject of a later chapter. And the deepest question raised here the verdict lived or died with one direction, ; which directions in a space does a matrix itself single out as the ones that matter? comes even sooner. It is the next chapter.  This closes the story the cat has been carrying since . There, arithmetic acted on one picture; in , two pictures spanned a plane; here, pictures are compared, averaged, and finally judged. A machine that tells a cat from a bare wall by squaring forty-eight subtractions is not yet seeing. But it is deciding, its decision is a linear transformation and a threshold, and the linear part of a modern image recognizer still consists largely of the operations studied here, run at scale through billions of weights instead of forty-eight: weighted sums, dot products, and linear transformations. What those recognizers have and this one does not is the nonlinear step of , inserted between the linear stages. That step is where their additional power comes from, and it is not in this chapter.   "
},
{
  "id": "fig-recognition-two-photos",
  "level": "2",
  "url": "sec-recognition.html#fig-recognition-two-photos",
  "type": "Figure",
  "number": "7.64",
  "title": "",
  "body": " The two photographs the machine must tell apart, with the cut marked on each. The outlined rectangle occupies the same place in both columns to and rows to of the grid of pixels and the faint lines inside it divide it into the array of blocks whose averages are the entries of the matrix. In that rectangle holds the cat's left eye; in the cat has left the corner and the very same rectangle holds nothing but wall.    The alive cat: the marked block is , and the eye is in it.   A grayscale illustration of a cat sitting upright inside a wooden box labelled Schrodinger's Cat, beside a mechanism connected to a container marked with a skull and crossbones; a red rectangle labelled A nought, ruled into a grid of small blocks, outlines the cat's left eye     The dead cat: the same block is , and it is bare wall.   The same box and mechanism in grayscale, with the cat lying motionless on the floor of the box and the container gone; a red rectangle labelled D nought, in the same position as before and ruled into the same grid, outlines an empty stretch of the back wall     "
},
{
  "id": "tab-recognition-notation",
  "level": "2",
  "url": "sec-recognition.html#tab-recognition-notation",
  "type": "Table",
  "number": "7.65",
  "title": "The symbols of this section.",
  "body": " The symbols of this section.    symbol  meaning     the clean cat-corner patch     the clean empty-corner patch     the two references the classifier is currently using     an incoming picture, to be classified     the midpoint of the two references     the discriminating direction, or weight picture     the weight picture scaled to length     the threshold     the average of a pile of photographs a prototype     a disturbance added to a picture     the parts of along and perpendicular to     the all-ones picture     the angle between two pictures    "
},
{
  "id": "def-picture-distance",
  "level": "2",
  "url": "sec-recognition.html#def-picture-distance",
  "type": "Definition",
  "number": "7.66",
  "title": "Dot Product, Length, and Distance for Pictures.",
  "body": " Dot Product, Length, and Distance for Pictures   For pictures and in , the dot product , the length , and the distance are    "
},
{
  "id": "rem-recognition-which-basis",
  "level": "2",
  "url": "sec-recognition.html#rem-recognition-which-basis",
  "type": "Question",
  "number": "7.67",
  "title": "Whose Coordinates Does the Distance Use?",
  "body": " Whose Coordinates Does the Distance Use?   The formula in reads a picture through its pixel entries its coordinates with respect to the pixel basis  of . But showed the same picture wearing different coordinates in a different basis. If we computed the same formula from those coordinates instead, would we get the same length?    No. Inside the plane of cats of , the picture has -coordinates , whose formula gives , and -coordinates , whose formula gives ; and the pixel entries of the photograph itself give yet a third, vastly larger number. The formula does not read the vector; it reads the list of coordinates it is handed, so the number it returns depends on which basis produced that list. Stated carefully, a length comes from a choice of measurement rather than from a choice of basis. The formula of is one such choice, known as the Frobenius inner product on ; the pixel basis is orthonormal for it, and so is any other orthonormal basis, all of which return the same length. An arbitrary basis such as or above does not. Orthonormal bases are a subject of a later chapter; here it is enough to fix one basis and never move. Throughout this section that basis is fixed once and for all: the pixel basis, one coordinate per pixel, which is also exactly the choice under which agrees with in .   "
},
{
  "id": "rem-recognition-transport",
  "level": "2",
  "url": "sec-recognition.html#rem-recognition-transport",
  "type": "Remark",
  "number": "7.68",
  "title": "What Else Rides Across.",
  "body": " What Else Rides Across  The dot product is not a special case. Any notion that settles by a formula in the coordinates of a vector not only the dot product, but perpendicularity and angle as well rides to pictures along the isomorphism of in exactly the way has just carried it: read the picture through its pixel entries and run the formula. This section will cash that promise twice more, once for perpendicular pictures in and once for the angle between two pictures in .  "
},
{
  "id": "def-nearest-reference",
  "level": "2",
  "url": "sec-recognition.html#def-nearest-reference",
  "type": "Definition",
  "number": "7.69",
  "title": "The Nearest-Reference Rule.",
  "body": " The Nearest-Reference Rule   Fix reference pictures  and , each carrying a label. Given a new picture , compute and , and assign the label of the nearer reference. If the two distances are equal, the rule declines to answer.   "
},
{
  "id": "p-grain-model",
  "level": "2",
  "url": "sec-recognition.html#p-grain-model",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "grain "
},
{
  "id": "rem-recognition-probability-signpost",
  "level": "2",
  "url": "sec-recognition.html#rem-recognition-probability-signpost",
  "type": "Remark",
  "number": "7.70",
  "title": "Where Probability Is Needed, and Where It Is Not.",
  "body": " Where Probability Is Needed, and Where It Is Not  This section uses probability at two different depths, and it is worth marking which is which before the grain arrives. The shallow use is everywhere and asks nothing: grain is modelled as an error at each pixel, independent of the others, with mean and standard deviation , and experiments are scored by counting how many verdicts out of a few hundred came out right. Those two phrases are the whole of what is needed to read the main line of the section. The deep use distributions, the normal curve, the law of large numbers, the central limit theorem is confined to the starred subsection and to two footnotes, and , each of which names the theorem doing the work rather than assuming it. Nothing later in the book depends on any of it.  "
},
{
  "id": "p-score",
  "level": "2",
  "url": "sec-recognition.html#p-score",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "midpoint discriminating direction score "
},
{
  "id": "subsec-recognition-score-4",
  "level": "2",
  "url": "sec-recognition.html#subsec-recognition-score-4",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "decision boundary "
},
{
  "id": "p-score-numbers",
  "level": "2",
  "url": "sec-recognition.html#p-score-numbers",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "weight picture threshold "
},
{
  "id": "thm-weight-picture",
  "level": "2",
  "url": "sec-recognition.html#thm-weight-picture",
  "type": "Theorem",
  "number": "7.71",
  "title": "Every Linear Verdict Is a Weight Picture.",
  "body": " Every Linear Verdict Is a Weight Picture   Let be any linear transformation. Then there is exactly one picture with for every , namely the picture whose entry is , where is the pixel basis.    Every picture is a linear combination of the pixel basis, , so linearity of gives Let be the picture with entries . The sum on the right is then , which is by . For uniqueness, suppose for every . Feeding the machine a single lit pixel, , gives , and this at every says .   "
},
{
  "id": "rem-recognition-level-sets",
  "level": "2",
  "url": "sec-recognition.html#rem-recognition-level-sets",
  "type": "Remark",
  "number": "7.72",
  "title": "The Boundary Comes in Parallel Copies.",
  "body": " The Boundary Comes in Parallel Copies  The boundary is one member of a family. Fix a number and a picture with . Then exactly when , that is, exactly when lies in . So each set is the translate a parallel copy of the boundary , one copy for every real number, stacked through picture space like the pages of a book. The blend line cuts through them at constant speed, and that is the whole geometric content of . The picture stands perpendicular to every page, in the sense makes precise.  "
},
{
  "id": "fig-decision-boundary",
  "level": "2",
  "url": "sec-recognition.html#fig-decision-boundary",
  "type": "Figure",
  "number": "7.73",
  "title": "",
  "body": " What the classifier actually watches. The boundary is the flat through the midpoint perpendicular to . A long disturbance that runs nearly along the boundary changes the score hardly at all; a much shorter one aimed along carries the picture across it. Only the part of the movement in the -direction counts.   A two-dimensional schematic: a vertical decision boundary line with the empty-wall region on the left and the cat region on the right; the references Q and P sit symmetrically on either side with their midpoint M on the line; an arrow labelled W runs from Q to P perpendicular to the line; a long arrow from P runs nearly parallel to the boundary and stays on the cat side; a shorter arrow from P aimed back along W crosses the boundary into the empty-wall side        s(X) negative:  empty wall     s(X) positive:  cat     s(X)=0        Q  P  M     W = P - Q     grain G : long,  but G \\cdot W small     dimming: short,  but aimed along W                   "
},
{
  "id": "rem-recognition-neuron",
  "level": "2",
  "url": "sec-recognition.html#rem-recognition-neuron",
  "type": "Remark",
  "number": "7.74",
  "title": "One Neuron.",
  "body": " One Neuron  An object that multiplies its inputs by fixed weights, adds, subtracts a threshold, and reports only the sign has a name: it is an artificial neuron , and a machine made of exactly one of them is the perceptron , proposed in 1958 as a model of how a nerve cell might decide. Frank Rosenblatt built the first one at the Cornell Aeronautical Laboratory; its intended application was, from the beginning, recognizing images. A modern image recognizer is millions of these composed in layers, with two upgrades: the weights are not obtained by averaging two references but adjusted step by step to reduce error on examples, and a simple nonlinear function is applied between layers necessarily, since applying one linear transformation after another yields a transformation that is again linear, so that without the nonlinearity a whole stack of layers could do no more than one neuron pretending to be many. The scale is new; the arithmetic inside is the arithmetic of this section.  The blindness scales too. A layer of neurons is a linear transformation followed by thresholds, and applying to each of its outputs shows that its matrix in the pixel basis has the weight pictures as its rows. then forces the kernel of that transformation to have dimension at least : no matter how the weights are trained, at least dimensions of change stay invisible to the entire layer, and will identify them as the pictures perpendicular to all weight pictures at once.  "
},
{
  "id": "def-picture-perpendicular",
  "level": "2",
  "url": "sec-recognition.html#def-picture-perpendicular",
  "type": "Definition",
  "number": "7.75",
  "title": "Perpendicular Pictures.",
  "body": " Perpendicular Pictures   Two pictures and in are perpendicular when    "
},
{
  "id": "rem-picture-pythagoras",
  "level": "2",
  "url": "sec-recognition.html#rem-picture-pythagoras",
  "type": "Remark",
  "number": "7.76",
  "title": "Pythagoras for Pictures.",
  "body": " Pythagoras for Pictures  If , then Read with in place of : it becomes , and the middle term is zero by assumption. The - - triangle of the first example of this section was this identity in the case.  "
},
{
  "id": "lem-picture-dot-bound",
  "level": "2",
  "url": "sec-recognition.html#lem-picture-dot-bound",
  "type": "Lemma",
  "number": "7.77",
  "title": "The Dot Product Cannot Outrun the Lengths.",
  "body": " The Dot Product Cannot Outrun the Lengths   For all pictures and in , with equality exactly when one of the two pictures is a scalar multiple of the other.    If is the zero picture both sides are and , so assume and set . Expanding by linearity in each argument, The left side is a sum of squares, hence , and , so . Taking square roots gives the inequality. Equality holds exactly when , that is, when is the zero picture, which says .   "
},
{
  "id": "subsec-recognition-average-4",
  "level": "2",
  "url": "sec-recognition.html#subsec-recognition-average-4",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "prototype "
},
{
  "id": "thm-average-prototype",
  "level": "2",
  "url": "sec-recognition.html#thm-average-prototype",
  "type": "Theorem",
  "number": "7.78",
  "title": "The Average Is the Best Single Reference.",
  "body": " The Average Is the Best Single Reference   Let be pictures in and let be their average. Then for every picture , In particular, the total squared distance from the photographs to is smallest for exactly one picture: .    Write and expand the square with the dot product: Sum over . The middle terms contribute , and the definition of the average says precisely that is the zero picture. What survives is the claimed identity, and since with equality only at , the minimum is at the average and nowhere else.   "
},
{
  "id": "rem-recognition-residuals",
  "level": "2",
  "url": "sec-recognition.html#rem-recognition-residuals",
  "type": "Remark",
  "number": "7.79",
  "title": "Pythagoras, Collectively.",
  "body": " Pythagoras, Collectively  The proof is in disguise, with one difference worth naming. There the cross term vanished because the two pieces were perpendicular to each other. Here the residual pictures need not be perpendicular to at all no single one of them has to be. What is true is that they sum to the zero picture, so their cross terms cancel collectively , and the squared lengths add exactly as they would for a right triangle. The average is the picture at which the residuals cancel.  "
},
{
  "id": "subsec-recognition-average-8",
  "level": "2",
  "url": "sec-recognition.html#subsec-recognition-average-8",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "supervised "
},
{
  "id": "rem-recognition-average-summary",
  "level": "2",
  "url": "sec-recognition.html#rem-recognition-average-summary",
  "type": "Remark",
  "number": "7.80",
  "title": "What the Average Is Good For.",
  "body": " What the Average Is Good For  In this section the average earns its place three ways one proved, one probabilistic, one demonstrated.    It is the best one-picture summary of the pile. This is what proves: if six labelled photographs must be compressed into a single reference, the average is the unique picture minimizing the total squared distance to them any other choice pays the extra . Nothing about verdicts; it is purely a statement about faithful summarization.     It is a denoiser an estimate of the clean corner the machine was never given. Grain pushes each pixel up or down with mean zero, so at every pixel the errors largely cancel: the root-mean-square error of the average of shots is times smaller than that of a single shot, so the average typically lands about times closer to the true corner the improvement the first cell above prints. The here is the additivity of variance, not the central limit theorem. At each pixel the errors are independent with mean and standard deviation the grain model of , one error per pixel per shot so their average has standard deviation , a two-line computation whose whole content is . That exact assumes independent, zero-mean, unclipped errors; grainy() clips to , which biases the average slightly negligibly at , about half a gray level at the darkest pixel, and visibly only for the large of . The version of the same fact is the law of large numbers. It says nothing about the shape of the error distribution; it is purely about its size . The central limit theorem, which concerns shape, appears in . The prototype is a good estimate of , not a provably best one: the theorem is about fitting the photographs the machine was handed, not about recovering the clean picture behind them.     Consequently it repairs the decision boundary, which is why the verdicts improve. The classifier depends on its references only through and : noisy references mean a corrupted and a misplaced boundary, while references closer to the true corners mean a boundary closer to the one built from and themselves. That is what the head-to-head comparison demonstrates.   The footnote to lives in the gap between the last two items: closest to the truth in least squares provably gives the best summary, and in the experiment gives better verdicts, but it does not prove that no other reference choice could classify the same photographs better still. The honest slogan is that the average is the best memory, not provably the best judge and a better memory happens to make a better judge.   collects the whole story in one picture: how the machine decides, how its accuracy is measured, and what such a measurement does and does not establish.   From image to accuracy: the decision rule, the test procedure, and the meaning of the result. The starred branch is the optional one, and the branch colors are the book's own olive for the rule, goldenrod for the testing, maroon for what the testing does and does not settle. Open the full-screen map in a new tab    A mind map with three branches. Branch one, how the machine decides: store the cat prototype P and wall prototype Q, prepare the decision rule with W equal to P minus Q and M equal to the midpoint of P and Q, receive a new image X, compute the score s of X as X minus M dot W, equivalent to choosing the nearer reference, and use the sign of the score: positive means cat, negative means empty wall, zero means undecided. Branch two, how accuracy is tested: use training images to build P and Q, prepare new labeled test images not used to build the prototypes, apply the same decision rule to every test image, compare each verdict with its true label as correct or incorrect, and report test accuracy as correct verdicts over total verdicts, giving both classifiers the same test set for a fair comparison; this branch is starred as optional, because it leans on a few ideas from probability that the book does not develop. Branch three, what the result establishes: it estimates accuracy under the chosen noise model and does not prove that no other classifier could do better    "
},
{
  "id": "fig-recognition-score-distributions",
  "level": "2",
  "url": "sec-recognition.html#fig-recognition-score-distributions",
  "type": "Figure",
  "number": "7.82",
  "title": "",
  "body": " How the scores of grainy shots distribute themselves. Wall shots pile up around and cat shots around , each in a bell curve of width ; a shot is misjudged exactly when its score lands on the wrong side of the boundary, so each shaded tail is the error probability. Doubling the spread from to turns a negligible tail into a tenth of all shots.   Two panels, each showing two bell curves over the score axis: a deep wine curve for wall shots centered at minus 7839 and an olive green curve for cat shots centered at plus 7839, with a dashed vertical decision boundary at score zero. In the left panel, labeled sigma equals 25, the curves are narrow and barely overlap, and each shaded tail crossing the boundary is 0.6 percent of its curve. In the right panel, labeled sigma equals 50, the curves are twice as wide and overlap visibly, and each shaded tail is 10.5 percent of its curve            -7839   0   +7839  score s(X)     boundary s(X) = 0     wall shots     cat shots   \\sigma = 25 : each shaded tail is 0.6% of its curve         -7839   0   +7839  score s(X)     boundary s(X) = 0     wall shots     cat shots   \\sigma = 50 : each shaded tail is 10.5% of its curve                              "
},
{
  "id": "fig-recognition-accuracy-curve",
  "level": "2",
  "url": "sec-recognition.html#fig-recognition-accuracy-curve",
  "type": "Figure",
  "number": "7.83",
  "title": "",
  "body": " The probability of a correct verdict against the grain size . The curve is the exact formula ; each dot is a held-out test of four thousand shots at that grain size, gray levels clipped to as a camera would. The two agree until the grain grows so large that clipping which the formula ignores begins to distort the shots. Even at the machine still beats guessing.   A graph of the probability of a correct verdict, from 0.5 to 1, against grain size sigma from 5 to 100. A smooth olive green curve, labeled exact formula Phi of norm of W over two sigma, starts at 1 for small sigma and descends to about 0.73 at sigma equals 100. Deep wine dots, labeled simulation of 4000 shots each, follow the curve closely until about sigma equals 60 and then drift slightly below it, with an annotation explaining that clipping at 0 and 255 drags real shots below the unclipped formula. A dashed horizontal line at 0.5 is labeled guessing, and an annotation marks the section's cell at sigma equals 25 with accuracy approximately 0.994               20   40   60   80   100   0.5   0.6   0.7   0.8   0.9   1.0  grain size \\sigma (gray levels)  probability of a correct verdict     guessing     exact formula \\Phi(\\| W \\| \/ 2\\sigma)              simulation, 4000 shots each     the section's cell:  \\sigma = 25 , accuracy \\approx 0.994     clipping at 0 and 255  drags real shots below  the unclipped formula                  "
},
{
  "id": "def-picture-angle",
  "level": "2",
  "url": "sec-recognition.html#def-picture-angle",
  "type": "Definition",
  "number": "7.84",
  "title": "The Angle Between Two Pictures.",
  "body": " The Angle Between Two Pictures   For nonzero pictures and in , the angle between them is the unique with    "
},
{
  "id": "sec-eigenvalues",
  "level": "1",
  "url": "sec-eigenvalues.html",
  "type": "Section",
  "number": "8.1",
  "title": "Eigenvalues and Eigenvectors",
  "body": " Eigenvalues and Eigenvectors   Two Directions That Stay on Their Lines  Before computing a large power, watch what one application of does to two special vectors. The vector doubles along its line, while reverses direction and becomes five times as long:    Press Play to see one application of , or use the slider to inspect it. Each arrow stays on its own dashed line through the origin. The positive factor preserves direction; the negative factor reverses it. The motion between the starting and ending arrows is a visual transition, not repeated applications of .    These nonzero vectors are called eigenvectors , and their scale factors and are the corresponding eigenvalues . Every nonzero vector on either of these two lines has the same scale factor as the displayed vector on that line.  The two eigenvectors form a basis of . Put them in the columns of , with their scale factors in the same order on the diagonal of : For any vector , applying can now be read as three steps:     Change coordinates with . Express the same vector in the eigenvector basis ( ): .     Scale with . The two eigenvector coordinates change independently: .     Return to standard coordinates with . Recombine the scaled components to obtain .    Thus for every , so . Read the product from right to left: change coordinates, scale, and return. This is why the columns of in the calculation below are the eigenvectors we just watched.  The same idea will explain the coupled oscillators in the last section of the next chapter. There, the eigenvectors and describe two normal modes of the carts. Multiplication by converts cart displacements into mode coordinates, the diagonal system gives an independent oscillation equation for each mode, and combines the modes back into the motion of the carts.    Motivation: Powers of a Matrix   Can We Compute Efficiently?   Can we efficiently calculate if ?    Consider the matrix and note that ( ). Let us compute : a diagonal matrix.  How can the above calculation help us solve the original question? Rearranging,   And therefore the inner factors telescope:   Powers of a diagonal matrix are trivial: so      Powers of a Diagonalizable Matrix   If is an matrix and is an invertible matrix such that , then for each .     Diagonalizing a Matrix   The process of finding an invertible matrix and a diagonal matrix such that is known as diagonalizing the matrix , and is referred to as the diagonalizing matrix. If such matrices and exist, then is called diagonalizable .     Questions     Are all matrices diagonalizable? If not, when is a matrix diagonalizable?    How can we diagonalize a matrix ? (How can we find and ?)        Eigenvalues and Eigenvectors   Eigenvalue and Eigenvector   Let be an matrix, a real number, and . If , then is an eigenvalue of , and is an eigenvector of corresponding to .     Verifying an Eigenvector   Let and . Is an eigenvector of ? If so, for which eigenvalue?    Multiplying gives This means is an eigenvalue of and is an eigenvector of corresponding to eigenvalue .     A Geometric Eigenvector   Consider reflection with respect to the -axis in ( ), with matrix , and take . Is an eigenvector of ? If so, for which eigenvalue? Explain the answer geometrically.    Multiplying gives so is an eigenvector of with eigenvalue . Geometrically this is obvious: points on the -axis do not move under this reflection.     Being an eigenvector is about direction. For from , the vector is an eigenvector: stays on the dashed line through . The vector is not: leaves the line through .           A\\vec{v} = 2\\vec{v}     \\vec{v}     A\\vec{w}     \\vec{w}                   Powers Without the Matrix   The entries of a square matrix are not given. We know only that two nonzero vectors and satisfy Let . Answer each part, then select Check Me to see feedback. You can change an answer and check again.     Applying to one term at a time gives , where is and is . Applying four times gives , where is and is .        Yes: .        does not leave alone: , so .       Since multiplication by is linear, . Now use .         Yes: .        , so the weight on changes sign.       The term of is , which the given information tells you directly.         Yes: each application of multiplies the term by , so the weight is .        . Each application of multiplies the weight on by , so four applications multiply it by , not by .        is the right factor. Do not lose the weight that puts on .       Apply four times. What happens to the weight on each time?         Yes: . Notice that itself never had to be written down, let alone multiplied by itself.       The sign of the term flips with each application of , and four flips give .       Four applications of multiply the weight on by , not by .       Each application of multiplies the weight on by . Do that four times.         Which of these vectors are eigenvectors of ? Select all of them.          is an eigenvector: it is not , and . Every nonzero multiple of an eigenvector is an eigenvector for the same eigenvalue.          is not an eigenvector. If , then , so . For this says , which is impossible. For any other it makes a multiple of , so that ; together with this forces , which is also impossible.          is an eigenvector: it equals , a nonzero multiple of .          is not an eigenvector: it equals , and requires an eigenvector to be nonzero.          is an eigenvector: , a nonzero multiple of . Subtracting removed the part of .         The Characteristic Polynomial   Question: How can we calculate the eigenvalues of a matrix? Rearranging the defining equation, This is a system of linear equations with coefficient matrix , and if there exists a nontrivial solution , then is not invertible ( ) and therefore, by ,    Characteristic Polynomial   The characteristic polynomial of an matrix is defined to be , where is the identity matrix.     Finding Eigenvalues   Find the eigenvalues of .     so giving and . These are exactly the diagonal entries of the matrix in .     Finding the Eigenvectors    Question: How can we calculate the eigenvectors of a matrix? Continue and find the eigenvectors.    For each eigenvalue we solve .   For :     For :    So and are basic eigenvectors of corresponding to eigenvalues and respectively. Note that these are precisely the columns of the matrix in  which answers the question of how was found.     "
},
{
  "id": "fig-eigenvector-geometry",
  "level": "2",
  "url": "sec-eigenvalues.html#fig-eigenvector-geometry",
  "type": "Figure",
  "number": "8.1",
  "title": "",
  "body": " Press Play to see one application of , or use the slider to inspect it. Each arrow stays on its own dashed line through the origin. The positive factor preserves direction; the negative factor reverses it. The motion between the starting and ending arrows is a visual transition, not repeated applications of .   "
},
{
  "id": "subsec-eigenvector-geometry-4",
  "level": "2",
  "url": "sec-eigenvalues.html#subsec-eigenvector-geometry-4",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "eigenvectors eigenvalues "
},
{
  "id": "eg-power-motivation",
  "level": "2",
  "url": "sec-eigenvalues.html#eg-power-motivation",
  "type": "Example",
  "number": "8.2",
  "title": "Can We Compute <span class=\"process-math\">\\(A^{1000}\\)<\/span> Efficiently?",
  "body": " Can We Compute Efficiently?   Can we efficiently calculate if ?    Consider the matrix and note that ( ). Let us compute : a diagonal matrix.  How can the above calculation help us solve the original question? Rearranging,   And therefore the inner factors telescope:   Powers of a diagonal matrix are trivial: so    "
},
{
  "id": "thm-powers-of-diagonalizable",
  "level": "2",
  "url": "sec-eigenvalues.html#thm-powers-of-diagonalizable",
  "type": "Theorem",
  "number": "8.3",
  "title": "Powers of a Diagonalizable Matrix.",
  "body": " Powers of a Diagonalizable Matrix   If is an matrix and is an invertible matrix such that , then for each .   "
},
{
  "id": "def-diagonalizable",
  "level": "2",
  "url": "sec-eigenvalues.html#def-diagonalizable",
  "type": "Definition",
  "number": "8.4",
  "title": "Diagonalizing a Matrix.",
  "body": " Diagonalizing a Matrix   The process of finding an invertible matrix and a diagonal matrix such that is known as diagonalizing the matrix , and is referred to as the diagonalizing matrix. If such matrices and exist, then is called diagonalizable .   "
},
{
  "id": "rem-diagonalization-questions",
  "level": "2",
  "url": "sec-eigenvalues.html#rem-diagonalization-questions",
  "type": "Remark",
  "number": "8.5",
  "title": "Questions.",
  "body": " Questions     Are all matrices diagonalizable? If not, when is a matrix diagonalizable?    How can we diagonalize a matrix ? (How can we find and ?)     "
},
{
  "id": "def-eigenvalue",
  "level": "2",
  "url": "sec-eigenvalues.html#def-eigenvalue",
  "type": "Definition",
  "number": "8.6",
  "title": "Eigenvalue and Eigenvector.",
  "body": " Eigenvalue and Eigenvector   Let be an matrix, a real number, and . If , then is an eigenvalue of , and is an eigenvector of corresponding to .   "
},
{
  "id": "eg-eigenvector-check",
  "level": "2",
  "url": "sec-eigenvalues.html#eg-eigenvector-check",
  "type": "Example",
  "number": "8.7",
  "title": "Verifying an Eigenvector.",
  "body": " Verifying an Eigenvector   Let and . Is an eigenvector of ? If so, for which eigenvalue?    Multiplying gives This means is an eigenvalue of and is an eigenvector of corresponding to eigenvalue .   "
},
{
  "id": "eg-eigenvector-reflection",
  "level": "2",
  "url": "sec-eigenvalues.html#eg-eigenvector-reflection",
  "type": "Example",
  "number": "8.8",
  "title": "A Geometric Eigenvector.",
  "body": " A Geometric Eigenvector   Consider reflection with respect to the -axis in ( ), with matrix , and take . Is an eigenvector of ? If so, for which eigenvalue? Explain the answer geometrically.    Multiplying gives so is an eigenvector of with eigenvalue . Geometrically this is obvious: points on the -axis do not move under this reflection.   "
},
{
  "id": "fig-eigenvector-direction",
  "level": "2",
  "url": "sec-eigenvalues.html#fig-eigenvector-direction",
  "type": "Figure",
  "number": "8.9",
  "title": "",
  "body": " Being an eigenvector is about direction. For from , the vector is an eigenvector: stays on the dashed line through . The vector is not: leaves the line through .           A\\vec{v} = 2\\vec{v}     \\vec{v}     A\\vec{w}     \\vec{w}                 "
},
{
  "id": "ck-powers-without-matrix",
  "level": "2",
  "url": "sec-eigenvalues.html#ck-powers-without-matrix",
  "type": "Checkpoint",
  "number": "8.10",
  "title": "Powers Without the Matrix.",
  "body": " Powers Without the Matrix   The entries of a square matrix are not given. We know only that two nonzero vectors and satisfy Let . Answer each part, then select Check Me to see feedback. You can change an answer and check again.     Applying to one term at a time gives , where is and is . Applying four times gives , where is and is .        Yes: .        does not leave alone: , so .       Since multiplication by is linear, . Now use .         Yes: .        , so the weight on changes sign.       The term of is , which the given information tells you directly.         Yes: each application of multiplies the term by , so the weight is .        . Each application of multiplies the weight on by , so four applications multiply it by , not by .        is the right factor. Do not lose the weight that puts on .       Apply four times. What happens to the weight on each time?         Yes: . Notice that itself never had to be written down, let alone multiplied by itself.       The sign of the term flips with each application of , and four flips give .       Four applications of multiply the weight on by , not by .       Each application of multiplies the weight on by . Do that four times.         Which of these vectors are eigenvectors of ? Select all of them.          is an eigenvector: it is not , and . Every nonzero multiple of an eigenvector is an eigenvector for the same eigenvalue.          is not an eigenvector. If , then , so . For this says , which is impossible. For any other it makes a multiple of , so that ; together with this forces , which is also impossible.          is an eigenvector: it equals , a nonzero multiple of .          is not an eigenvector: it equals , and requires an eigenvector to be nonzero.          is an eigenvector: , a nonzero multiple of . Subtracting removed the part of .      "
},
{
  "id": "p-eigenvalue-equation",
  "level": "2",
  "url": "sec-eigenvalues.html#p-eigenvalue-equation",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Question: How can we calculate the eigenvalues of a matrix? "
},
{
  "id": "def-characteristic-polynomial",
  "level": "2",
  "url": "sec-eigenvalues.html#def-characteristic-polynomial",
  "type": "Definition",
  "number": "8.11",
  "title": "Characteristic Polynomial.",
  "body": " Characteristic Polynomial   The characteristic polynomial of an matrix is defined to be , where is the identity matrix.   "
},
{
  "id": "eg-characteristic-polynomial",
  "level": "2",
  "url": "sec-eigenvalues.html#eg-characteristic-polynomial",
  "type": "Example",
  "number": "8.12",
  "title": "Finding Eigenvalues.",
  "body": " Finding Eigenvalues   Find the eigenvalues of .     so giving and . These are exactly the diagonal entries of the matrix in .   "
},
{
  "id": "eg-finding-eigenvectors",
  "level": "2",
  "url": "sec-eigenvalues.html#eg-finding-eigenvectors",
  "type": "Example",
  "number": "8.13",
  "title": "Finding the Eigenvectors.",
  "body": " Finding the Eigenvectors    Question: How can we calculate the eigenvectors of a matrix? Continue and find the eigenvectors.    For each eigenvalue we solve .   For :     For :    So and are basic eigenvectors of corresponding to eigenvalues and respectively. Note that these are precisely the columns of the matrix in  which answers the question of how was found.   "
},
{
  "id": "sec-diagonalization",
  "level": "1",
  "url": "sec-diagonalization.html",
  "type": "Section",
  "number": "8.2",
  "title": "Multiplicity, Eigenspaces, and Diagonalization",
  "body": " Multiplicity, Eigenspaces, and Diagonalization   Multiplicity and Basic Eigenvectors   Basic Eigenvector   A basic eigenvector of an matrix is any nonzero multiple of a basic solution ( ) to , where is an eigenvalue of .     Multiplicity of an Eigenvalue   Let be an eigenvalue of an matrix . The multiplicity of is the number of times the factor occurs in the characteristic polynomial ( ); that is, the largest integer for which is a factor of it.     An Eigenvalue of Multiplicity Two   Find the eigenvalues and eigenvectors of .     So has multiplicity ( ).   For , solving : Hence the eigenvalue has two corresponding basic eigenvectors, and . Note that the basic eigenvectors are NOT scalar multiples of each other.   For :    In summary, has two eigenvalues and with multiplicities and respectively. There are two basic eigenvectors corresponding to and one basic eigenvector corresponding to .  Note that any nonzero linear combination of basic eigenvectors corresponding to the same eigenvalue is also an eigenvector of . For instance, since it follows that      Three Distinct Eigenvalues   Find the eigenvalues and eigenvectors of .    Expanding and factoring gives so , , . They all have multiplicity one.   Finding the eigenvectors.  So , , and are basic eigenvectors corresponding to , , and .    The two examples above show the same thing. In , take one eigenvector for each of the two eigenvalues, for instance for and for . Neither is a multiple of the other, so this pair is linearly independent. In the three eigenvalues of are distinct, and the three basic eigenvectors found there form a linearly independent set: the matrix with these vectors as its columns has determinant ( and ). In both examples, eigenvectors that correspond to different eigenvalues turn out to be linearly independent. This is not a coincidence.  The general fact is stated below for a linear transformation . If is the matrix of , so that , then the eigenvalues and eigenvectors of are those of : a vector is an eigenvector of corresponding to the eigenvalue when .   Eigenvectors with Distinct Eigenvalues Are Linearly Independent   Let be a linear transformation, and suppose are eigenvectors of corresponding to distinct eigenvalues . Then the set is linearly independent.    Suppose for a contradiction that is linearly dependent. We show that two of the eigenvalues would then be equal.  An eigenvector is not the zero vector, so the set is linearly independent. Let be the largest number for which is linearly independent. Then , and the set is linearly dependent. By there are numbers , not all zero, with Here , because otherwise the first terms alone would be a nontrivial relation among the linearly independent vectors . Dividing by and solving for gives numbers with   Now compute in two ways. First apply to both sides of the last equation. Since is linear and for each , Second, multiply both sides of the same equation by the number : Subtracting the first result from the second, Because is linearly independent, every coefficient in this relation is zero:   Finally, the numbers are not all zero, since otherwise , and an eigenvector is not the zero vector. For an index with we get , which contradicts the assumption that the eigenvalues are distinct. Hence is linearly independent.      Eigenspaces and Diagonalizability  Let be an eigenvalue of an matrix , and let be the basic solutions of . As we have seen in the previous examples ( and ), these vectors are basic eigenvectors corresponding to . The set is a linearly independent set, because each basic solution has a in the position of its own free variable and a in the positions of the other free variables (see ). Also, is a subspace ( ).  In fact, since the solutions of are exactly the linear combinations of the basic solutions ( ), we know, by , that This subspace of is known as the eigenspace of corresponding to , and the basic solutions form a basis for it.   Diagonalizability   Let be an matrix. Then is diagonalizable if and only if the matrix has linearly independent eigenvectors.    Assume that has linearly independent eigenvectors . Then the matrix is invertible ( ) and we have and hence is diagonalizable.  Conversely, if is diagonalizable, then there exists an invertible matrix such that is diagonal, hence . Now assume are columns of . Then comparing columns of gives, for , which means the diagonal entries of are the eigenvalues of and the are their corresponding eigenvectors, which are linearly independent since we know is invertible.     The Previous Examples, Revisited  Revisiting the previous examples: note that in is and has linearly independent eigenvectors: the matrix with the three basic eigenvectors found there as its columns has determinant ( and ). As a result, is diagonalizable. Also, notice that in has distinct eigenvalues and each eigenvalue has a basic eigenvector corresponding to it. These three eigenvectors are linearly independent ( ), hence is diagonalizable as well.    Bases of Eigenspaces and Diagonalizability   Let be distinct eigenvalues of an matrix .     If are eigenvectors of corresponding to , then the set is linearly independent.    If are bases for the eigenspaces , then the set of all these basis vectors is linearly independent.    Suppose are all the distinct eigenvalues of . Then is diagonalizable if and only if the set of part 2 has exactly vectors.          Let be the matrix transformation . The eigenvalues and eigenvectors of are those of , so this is .    No vector belongs to two of the sets . A vector in both and with would satisfy , so , which is impossible because and a basis vector is not the zero vector.  Now suppose a linear combination of the vectors of is the zero vector. We show that all of its coefficients are zero. Collect the terms that involve the vectors of into a single vector . Then and each is a linear combination of the vectors of . So lies in the eigenspace of , which means that is either the zero vector or an eigenvector of corresponding to .  If some of the vectors were not zero, the nonzero ones would be eigenvectors corresponding to distinct eigenvalues, and their sum would be the zero vector. That sum is a relation among them in which every coefficient is , so they would be linearly dependent, contradicting part 1. Hence for every . Since is a basis, it is linearly independent, so every coefficient in is zero. This accounts for every coefficient of the original combination, and shows that is linearly independent.    Let be the number of vectors in . By part 2, consists of linearly independent eigenvectors of .  Assume that has exactly vectors. Then has linearly independent eigenvectors, so is diagonalizable by .  Conversely, assume that is diagonalizable. We show that has exactly vectors. By , has linearly independent eigenvectors. Each of them corresponds to one of , because these are all the eigenvalues of . Say of them correspond to , so that . These vectors are linearly independent, and they lie in the eigenspace of , which is spanned by the vectors of . So by , and adding these inequalities gives On the other hand, is a linearly independent set in , so it has at most vectors by . Therefore has exactly vectors.        Characterizing Diagonalizable Matrices   Let be an matrix whose characteristic polynomial factors completely into linear factors, where are distinct real numbers, so that is an eigenvalue of of multiplicity . Then is diagonalizable if and only if every eigenvalue yields exactly basic eigenvectors, i.e., the solution to has parameters.    The eigenvalues of are the roots of , so are all the distinct eigenvalues of . Let be the number of basic eigenvectors that yields. These basic eigenvectors form a basis for the eigenspace , so the set of has vectors. Also, the characteristic polynomial of an matrix has degree , so comparing degrees in the factorization gives   Assume that for every . We show that is diagonalizable. The set has vectors, so is diagonalizable by part 3 of .  Conversely, assume that is diagonalizable. We show that for every . There is an invertible matrix such that is diagonal. Let be the diagonal entries of . Since and , and give Comparing this with the factorization in the statement, is the number of diagonal entries of that are equal to . As in the proof of , the -th column of is an eigenvector of corresponding to . So exactly columns of are eigenvectors corresponding to .  These columns are linearly independent, because is invertible, and they lie in the eigenspace of , which is spanned by the vectors of . Hence by . On the other hand, part 3 of shows that has exactly vectors, so The numbers are therefore nonnegative and add up to zero, so each of them is zero. That is, for every .     When the Eigenvalues Are Distinct  A special case of these results is when every eigenvalue of a matrix has multiplicity one. An matrix with distinct eigenvalues is diagonalizable. In the language of , each of the eigenspaces contributes at least one vector to , so has at least vectors, and a linearly independent set in cannot have more than ( ).     Similar Matrices   Similar Matrices   Let and be matrices and suppose there exists an invertible matrix such that . Then and are called similar matrices .     Two Similar Matrices   Let , , and . Show that and are similar.    Let , , , so that . Then so and are similar matrices.   Observation. Here is obtained from by switching the columns, and right-multiplying by switches the columns of .     Similar Matrices Have the Same Eigenvalues   Let and be similar matrices such that , where , are matrices and is invertible. Then and have the same eigenvalues.     using in the first line, then and . Hence and have the same characteristic polynomial and therefore the same eigenvalues.  In particular, if is diagonalizable, then is similar to a diagonal matrix , and hence the eigenvalues of and are the same, which means the diagonal entries of are the eigenvalues of .     Using Similarity to Find Eigenvalues   Use to find the eigenvalues of the following matrix:     Note that a row operation followed by a column operation produces a much simpler matrix. Applying (left-multiplying by , as in ) and then (right-multiplying by ): where   Thus , or , so and are similar matrices and have the same eigenvalues. Since has a row of zeros in its lower-left corner, its characteristic polynomial factors immediately: So the eigenvalues of are , with multiplicity , and .     Another Addition to the Invertible Matrix Theorem   Let be an matrix. Then is invertible if and only if is not one of its eigenvalues.    By , is an eigenvalue of if and only if there is a vector with This says that the system has a nontrivial solution. By condition (2) of , this happens if and only if is not invertible. Hence is invertible if and only if is not one of its eigenvalues.    When the characteristic polynomial of factors completely into linear factors, as in , the determinant shows the same thing. Remember that the eigenvalues of , each written as many times as its multiplicity, are the roots of the characteristic polynomial, hence Now choose . Then Also, we know ( ). Therefore and exactly when at least one of the eigenvalues is zero.    Challenge: Build a Counterexample  Consider the claim: Every real matrix whose eigenvalues are all positive is diagonalizable over . Construct a counterexample satisfying all of these conditions:    Every entry of is a nonzero integer.   Its characteristic polynomial is    The eigenspace for has dimension one.    Verify your construction by computing the characteristic polynomial, finding a basis for each eigenspace, and explaining why is invertible but not diagonalizable. Use and to justify your conclusion.   Build and check your matrix. After it satisfies all three conditions, use Show verification to compare the eigenspace bases with your own work. Different valid matrices are accepted.     Open the matrix builder on its own. For written work, start with nine unknown entries and impose the three conditions above; the problem can also be completed without the builder.    Challenge: Predict, Then Animate  Let and define Name the two coordinates of the vector after iterations so the subscript records the iteration and the letter records the coordinate: is the first coordinate of and is the second. Measure the size of by The bars mean absolute value, so is the largest absolute value among the coordinates of . For example, if and , then . This measure of size is called the infinity norm of .  Before playing the animation, record predictions and justify them:  For which values of is diagonalizable?  Does approach the origin for every parameter value? Can increase initially?  What is the exact maximum of , and which iteration or iterations attain it? Include both parameter endpoints.  As approaches zero, the eigenvector directions approach one another. Does this force the maximum excursion to become unbounded?  Use diagonalization where it applies and a direct calculation in any exceptional case. Compare your predictions with the trajectory and the graph of before opening the explanation.   Record all four predictions to unlock playback. The vector trajectory, eigendirections, and size graph share the same parameter and iteration. Pause, step through the iterates, and compare the parameter endpoints.     Open the prediction challenge on its own. The matrix, recurrence, and questions above also give a complete written version of the challenge.   "
},
{
  "id": "def-basic-eigenvector",
  "level": "2",
  "url": "sec-diagonalization.html#def-basic-eigenvector",
  "type": "Definition",
  "number": "8.14",
  "title": "Basic Eigenvector.",
  "body": " Basic Eigenvector   A basic eigenvector of an matrix is any nonzero multiple of a basic solution ( ) to , where is an eigenvalue of .   "
},
{
  "id": "def-multiplicity",
  "level": "2",
  "url": "sec-diagonalization.html#def-multiplicity",
  "type": "Definition",
  "number": "8.15",
  "title": "Multiplicity of an Eigenvalue.",
  "body": " Multiplicity of an Eigenvalue   Let be an eigenvalue of an matrix . The multiplicity of is the number of times the factor occurs in the characteristic polynomial ( ); that is, the largest integer for which is a factor of it.   "
},
{
  "id": "eg-repeated-eigenvalue",
  "level": "2",
  "url": "sec-diagonalization.html#eg-repeated-eigenvalue",
  "type": "Example",
  "number": "8.16",
  "title": "An Eigenvalue of Multiplicity Two.",
  "body": " An Eigenvalue of Multiplicity Two   Find the eigenvalues and eigenvectors of .     So has multiplicity ( ).   For , solving : Hence the eigenvalue has two corresponding basic eigenvectors, and . Note that the basic eigenvectors are NOT scalar multiples of each other.   For :    In summary, has two eigenvalues and with multiplicities and respectively. There are two basic eigenvectors corresponding to and one basic eigenvector corresponding to .  Note that any nonzero linear combination of basic eigenvectors corresponding to the same eigenvalue is also an eigenvector of . For instance, since it follows that    "
},
{
  "id": "eg-three-distinct-eigenvalues",
  "level": "2",
  "url": "sec-diagonalization.html#eg-three-distinct-eigenvalues",
  "type": "Example",
  "number": "8.17",
  "title": "Three Distinct Eigenvalues.",
  "body": " Three Distinct Eigenvalues   Find the eigenvalues and eigenvectors of .    Expanding and factoring gives so , , . They all have multiplicity one.   Finding the eigenvectors.  So , , and are basic eigenvectors corresponding to , , and .   "
},
{
  "id": "thm-distinct-eigenvalues-independent",
  "level": "2",
  "url": "sec-diagonalization.html#thm-distinct-eigenvalues-independent",
  "type": "Theorem",
  "number": "8.18",
  "title": "Eigenvectors with Distinct Eigenvalues Are Linearly Independent.",
  "body": " Eigenvectors with Distinct Eigenvalues Are Linearly Independent   Let be a linear transformation, and suppose are eigenvectors of corresponding to distinct eigenvalues . Then the set is linearly independent.    Suppose for a contradiction that is linearly dependent. We show that two of the eigenvalues would then be equal.  An eigenvector is not the zero vector, so the set is linearly independent. Let be the largest number for which is linearly independent. Then , and the set is linearly dependent. By there are numbers , not all zero, with Here , because otherwise the first terms alone would be a nontrivial relation among the linearly independent vectors . Dividing by and solving for gives numbers with   Now compute in two ways. First apply to both sides of the last equation. Since is linear and for each , Second, multiply both sides of the same equation by the number : Subtracting the first result from the second, Because is linearly independent, every coefficient in this relation is zero:   Finally, the numbers are not all zero, since otherwise , and an eigenvector is not the zero vector. For an index with we get , which contradicts the assumption that the eigenvalues are distinct. Hence is linearly independent.   "
},
{
  "id": "p-eigenspace",
  "level": "2",
  "url": "sec-diagonalization.html#p-eigenspace",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "eigenspace "
},
{
  "id": "thm-diagonalizable-iff",
  "level": "2",
  "url": "sec-diagonalization.html#thm-diagonalizable-iff",
  "type": "Theorem",
  "number": "8.19",
  "title": "Diagonalizability.",
  "body": " Diagonalizability   Let be an matrix. Then is diagonalizable if and only if the matrix has linearly independent eigenvectors.    Assume that has linearly independent eigenvectors . Then the matrix is invertible ( ) and we have and hence is diagonalizable.  Conversely, if is diagonalizable, then there exists an invertible matrix such that is diagonal, hence . Now assume are columns of . Then comparing columns of gives, for , which means the diagonal entries of are the eigenvalues of and the are their corresponding eigenvectors, which are linearly independent since we know is invertible.   "
},
{
  "id": "rem-revisit-examples",
  "level": "2",
  "url": "sec-diagonalization.html#rem-revisit-examples",
  "type": "Remark",
  "number": "8.20",
  "title": "The Previous Examples, Revisited.",
  "body": " The Previous Examples, Revisited  Revisiting the previous examples: note that in is and has linearly independent eigenvectors: the matrix with the three basic eigenvectors found there as its columns has determinant ( and ). As a result, is diagonalizable. Also, notice that in has distinct eigenvalues and each eigenvalue has a basic eigenvector corresponding to it. These three eigenvectors are linearly independent ( ), hence is diagonalizable as well.  "
},
{
  "id": "thm-eigenspace-bases",
  "level": "2",
  "url": "sec-diagonalization.html#thm-eigenspace-bases",
  "type": "Theorem",
  "number": "8.21",
  "title": "Bases of Eigenspaces and Diagonalizability.",
  "body": " Bases of Eigenspaces and Diagonalizability   Let be distinct eigenvalues of an matrix .     If are eigenvectors of corresponding to , then the set is linearly independent.    If are bases for the eigenspaces , then the set of all these basis vectors is linearly independent.    Suppose are all the distinct eigenvalues of . Then is diagonalizable if and only if the set of part 2 has exactly vectors.          Let be the matrix transformation . The eigenvalues and eigenvectors of are those of , so this is .    No vector belongs to two of the sets . A vector in both and with would satisfy , so , which is impossible because and a basis vector is not the zero vector.  Now suppose a linear combination of the vectors of is the zero vector. We show that all of its coefficients are zero. Collect the terms that involve the vectors of into a single vector . Then and each is a linear combination of the vectors of . So lies in the eigenspace of , which means that is either the zero vector or an eigenvector of corresponding to .  If some of the vectors were not zero, the nonzero ones would be eigenvectors corresponding to distinct eigenvalues, and their sum would be the zero vector. That sum is a relation among them in which every coefficient is , so they would be linearly dependent, contradicting part 1. Hence for every . Since is a basis, it is linearly independent, so every coefficient in is zero. This accounts for every coefficient of the original combination, and shows that is linearly independent.    Let be the number of vectors in . By part 2, consists of linearly independent eigenvectors of .  Assume that has exactly vectors. Then has linearly independent eigenvectors, so is diagonalizable by .  Conversely, assume that is diagonalizable. We show that has exactly vectors. By , has linearly independent eigenvectors. Each of them corresponds to one of , because these are all the eigenvalues of . Say of them correspond to , so that . These vectors are linearly independent, and they lie in the eigenspace of , which is spanned by the vectors of . So by , and adding these inequalities gives On the other hand, is a linearly independent set in , so it has at most vectors by . Therefore has exactly vectors.      "
},
{
  "id": "thm-characterizing-diagonalizable",
  "level": "2",
  "url": "sec-diagonalization.html#thm-characterizing-diagonalizable",
  "type": "Theorem",
  "number": "8.22",
  "title": "Characterizing Diagonalizable Matrices.",
  "body": " Characterizing Diagonalizable Matrices   Let be an matrix whose characteristic polynomial factors completely into linear factors, where are distinct real numbers, so that is an eigenvalue of of multiplicity . Then is diagonalizable if and only if every eigenvalue yields exactly basic eigenvectors, i.e., the solution to has parameters.    The eigenvalues of are the roots of , so are all the distinct eigenvalues of . Let be the number of basic eigenvectors that yields. These basic eigenvectors form a basis for the eigenspace , so the set of has vectors. Also, the characteristic polynomial of an matrix has degree , so comparing degrees in the factorization gives   Assume that for every . We show that is diagonalizable. The set has vectors, so is diagonalizable by part 3 of .  Conversely, assume that is diagonalizable. We show that for every . There is an invertible matrix such that is diagonal. Let be the diagonal entries of . Since and , and give Comparing this with the factorization in the statement, is the number of diagonal entries of that are equal to . As in the proof of , the -th column of is an eigenvector of corresponding to . So exactly columns of are eigenvectors corresponding to .  These columns are linearly independent, because is invertible, and they lie in the eigenspace of , which is spanned by the vectors of . Hence by . On the other hand, part 3 of shows that has exactly vectors, so The numbers are therefore nonnegative and add up to zero, so each of them is zero. That is, for every .   "
},
{
  "id": "rem-distinct-eigenvalues-diagonalizable",
  "level": "2",
  "url": "sec-diagonalization.html#rem-distinct-eigenvalues-diagonalizable",
  "type": "Remark",
  "number": "8.23",
  "title": "When the Eigenvalues Are Distinct.",
  "body": " When the Eigenvalues Are Distinct  A special case of these results is when every eigenvalue of a matrix has multiplicity one. An matrix with distinct eigenvalues is diagonalizable. In the language of , each of the eigenspaces contributes at least one vector to , so has at least vectors, and a linearly independent set in cannot have more than ( ).  "
},
{
  "id": "def-similar",
  "level": "2",
  "url": "sec-diagonalization.html#def-similar",
  "type": "Definition",
  "number": "8.24",
  "title": "Similar Matrices.",
  "body": " Similar Matrices   Let and be matrices and suppose there exists an invertible matrix such that . Then and are called similar matrices .   "
},
{
  "id": "eg-similar-matrices",
  "level": "2",
  "url": "sec-diagonalization.html#eg-similar-matrices",
  "type": "Example",
  "number": "8.25",
  "title": "Two Similar Matrices.",
  "body": " Two Similar Matrices   Let , , and . Show that and are similar.    Let , , , so that . Then so and are similar matrices.   Observation. Here is obtained from by switching the columns, and right-multiplying by switches the columns of .   "
},
{
  "id": "thm-similar-same-eigenvalues",
  "level": "2",
  "url": "sec-diagonalization.html#thm-similar-same-eigenvalues",
  "type": "Theorem",
  "number": "8.26",
  "title": "Similar Matrices Have the Same Eigenvalues.",
  "body": " Similar Matrices Have the Same Eigenvalues   Let and be similar matrices such that , where , are matrices and is invertible. Then and have the same eigenvalues.     using in the first line, then and . Hence and have the same characteristic polynomial and therefore the same eigenvalues.  In particular, if is diagonalizable, then is similar to a diagonal matrix , and hence the eigenvalues of and are the same, which means the diagonal entries of are the eigenvalues of .   "
},
{
  "id": "eg-similar-shortcut",
  "level": "2",
  "url": "sec-diagonalization.html#eg-similar-shortcut",
  "type": "Example",
  "number": "8.27",
  "title": "Using Similarity to Find Eigenvalues.",
  "body": " Using Similarity to Find Eigenvalues   Use to find the eigenvalues of the following matrix:     Note that a row operation followed by a column operation produces a much simpler matrix. Applying (left-multiplying by , as in ) and then (right-multiplying by ): where   Thus , or , so and are similar matrices and have the same eigenvalues. Since has a row of zeros in its lower-left corner, its characteristic polynomial factors immediately: So the eigenvalues of are , with multiplicity , and .   "
},
{
  "id": "thm-imt-eigenvalue",
  "level": "2",
  "url": "sec-diagonalization.html#thm-imt-eigenvalue",
  "type": "Theorem",
  "number": "8.28",
  "title": "Another Addition to the Invertible Matrix Theorem.",
  "body": " Another Addition to the Invertible Matrix Theorem   Let be an matrix. Then is invertible if and only if is not one of its eigenvalues.    By , is an eigenvalue of if and only if there is a vector with This says that the system has a nontrivial solution. By condition (2) of , this happens if and only if is not invertible. Hence is invertible if and only if is not one of its eigenvalues.   "
},
{
  "id": "fig-counterexample-diagonalization",
  "level": "2",
  "url": "sec-diagonalization.html#fig-counterexample-diagonalization",
  "type": "Figure",
  "number": "8.29",
  "title": "",
  "body": " Build and check your matrix. After it satisfies all three conditions, use Show verification to compare the eigenspace bases with your own work. Different valid matrices are accepted.   "
},
{
  "id": "p-predict-setup",
  "level": "2",
  "url": "sec-diagonalization.html#p-predict-setup",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "infinity norm "
},
{
  "id": "fig-predict-transient-growth",
  "level": "2",
  "url": "sec-diagonalization.html#fig-predict-transient-growth",
  "type": "Figure",
  "number": "8.30",
  "title": "",
  "body": " Record all four predictions to unlock playback. The vector trajectory, eigendirections, and size graph share the same parameter and iteration. Pause, step through the iterates, and compare the parameter endpoints.   "
},
{
  "id": "sec-markov-chains",
  "level": "1",
  "url": "sec-markov-chains.html",
  "type": "Section",
  "number": "9.1",
  "title": "Markov Chains and Steady States",
  "body": " Markov Chains and Steady States   A First Example   Markov Chain, State Vector, and Transition Matrix   A Markov chain describes a system that is in exactly one of states at each step and that moves from state to state by chance, in such a way that the probabilities for the next step depend only on the state at the present step.     The state vector  is the vector in whose th entry is the probability that the system is in state at step .    The transition matrix  is the matrix whose -entry is the probability that the system moves to state at the next step, given that it is in state now.     The state vectors then satisfy for      Alice's Lunch   Alice always eats lunch either at restaurant or restaurant . Suppose that  Initially she is equally likely to eat at each restaurant.  She never eats at two days in a row.   If she eats at restaurant one day, then the next day she is three times as likely to eat at as at .   Calculate the probabilities of her eating at and for the first week. What do you notice?   The state diagram of Alice's lunches. Each arrow carries the probability of moving from one restaurant to the other on the next day; the loop at is the probability of staying.         A     B     1     \\tfrac{1}{4}     \\tfrac{3}{4}                    The initial state vector is , and the transition matrix ( ) is where the columns are indexed by today's restaurant ( , then ) and the rows by the next day's.  Iterating ,   The state vectors seem to be converging to . Also, we tried changing the initial state vector and it seemed that the transition matrix above causes the state vectors to converge to independent of the choice of .     Steady State  Sometimes, as in the example of the customer who ate lunch in restaurant or ( ), the state vectors converge to a particular vector, called the steady state vector.    How do we know if a Markov chain has a steady state vector?  If a Markov chain has a steady state vector, how do we find it?  First we need to learn about regular and stochastic matrices.     Regular and Stochastic Matrices   Regular Matrix   The matrix is a regular matrix if, for some integer , all entries of are strictly positive.     A Regular Matrix   Show that is a regular matrix.     is a regular matrix, since and all the entries of are positive.     A Matrix That Is Not Regular   Show that is not regular.     is not regular, since , , , and so on. In other words, hence always has zeros as its entries.     Stochastic Matrix   A square matrix is a stochastic matrix if its columns are probability vectors, i.e., each column has nonnegative entries summing to .     A General Stochastic Matrix  As an example, consider a stochastic matrix whose entries are all nonzero:     Stochastic Matrices Preserve Sums   Show that stochastic matrices ( ) preserve the sum of entries when acting on vectors in .    Assume is a stochastic matrix and . Then the th entry of is and so the sum of entries of . The inner sum equals one since is stochastic.     Every Stochastic Matrix Has Eigenvalue One   Show that every stochastic matrix has eigenvalue one.     (I) Note that is an eigenvector of with eigenvalue one. For example, with , Note that each entry of is equal to the sum of entries in a column of , and since the columns of are probability vectors, they add up to one.   (II) Also, by , , which means and have the same eigenvalues.  From (I) and (II): has eigenvalue one.     Eigenvalues of a Stochastic Matrix Satisfy   Show that eigenvalues of a stochastic matrix satisfy .    Assume is an eigenvector of with eigenvalue , and assume that is the entry of with largest absolute value, so for all .  Writing so that , and focusing on the th entry of , where the first inequality holds because the absolute value of a sum is at most the sum of absolute values, and the last step uses that is stochastic.  Therefore and hence . Finally, since and have the same eigenvalues ( ), we have completed the proof.      Existence of a Unique Steady State   Existence of a Unique Steady State   If the transition matrix of a Markov chain is a regular ( ) stochastic ( ) matrix, then it has a unique steady state.    We prove this for matrices in . The proof for larger matrices is not given in these notes.     Finding the Steady State   If an regular stochastic matrix is the transition matrix of a Markov chain, then the steady state vector can be found by solving for a probability vector .    For matrices this is also proved in : the steady state is the eigenvector of for the eigenvalue whose entries add up to .     The Steady State for Alice's Lunch   Does the matrix have a unique steady state vector? If so, find the steady state vector.     (I)  is a stochastic matrix ( ), since the sum of entries in each column is equal to one.   (II)  is a regular matrix ( ), since and all the entries of are positive.  From (I) and (II), has a unique steady state vector, by .  To find it, as in , solve , or , for :   Now, remember that entries of the state represent Alice's probabilities of eating at restaurants and , hence they must add up to one: so the steady state is Note that this is the same result that we got numerically earlier in .     Why the Steady State Is Reached   Prove the following statement: if is a regular transition matrix then has a steady state vector and furthermore for any initial vector we have .    A stochastic matrix is of the form Note that if , then and alternates between and , hence is not regular. Also, if , then , which is clearly not regular. Therefore, we can ignore these two cases.  To compute , we first diagonalize ( ). Computing the eigenvalues and the eigenvectors gives Then, by ,   Now , since and therefore . Therefore   Now, if the initial probability vector is , then which is the probability vector corresponding to eigenvector with eigenvalue one, and is independent of .   Summary.   is a regular stochastic matrix.  is an initial probability vector.    is a probability eigenvector of corresponding to eigenvalue one.    The steady state vector is : . This means that to find the steady state vector of , we can find the eigenvector corresponding to eigenvalue one and normalize it.        "
},
{
  "id": "def-markov-chain",
  "level": "2",
  "url": "sec-markov-chains.html#def-markov-chain",
  "type": "Definition",
  "number": "9.1",
  "title": "Markov Chain, State Vector, and Transition Matrix.",
  "body": " Markov Chain, State Vector, and Transition Matrix   A Markov chain describes a system that is in exactly one of states at each step and that moves from state to state by chance, in such a way that the probabilities for the next step depend only on the state at the present step.     The state vector  is the vector in whose th entry is the probability that the system is in state at step .    The transition matrix  is the matrix whose -entry is the probability that the system moves to state at the next step, given that it is in state now.     The state vectors then satisfy for    "
},
{
  "id": "eg-alice-lunch",
  "level": "2",
  "url": "sec-markov-chains.html#eg-alice-lunch",
  "type": "Example",
  "number": "9.2",
  "title": "Alice’s Lunch.",
  "body": " Alice's Lunch   Alice always eats lunch either at restaurant or restaurant . Suppose that  Initially she is equally likely to eat at each restaurant.  She never eats at two days in a row.   If she eats at restaurant one day, then the next day she is three times as likely to eat at as at .   Calculate the probabilities of her eating at and for the first week. What do you notice?   The state diagram of Alice's lunches. Each arrow carries the probability of moving from one restaurant to the other on the next day; the loop at is the probability of staying.         A     B     1     \\tfrac{1}{4}     \\tfrac{3}{4}                    The initial state vector is , and the transition matrix ( ) is where the columns are indexed by today's restaurant ( , then ) and the rows by the next day's.  Iterating ,   The state vectors seem to be converging to . Also, we tried changing the initial state vector and it seemed that the transition matrix above causes the state vectors to converge to independent of the choice of .   "
},
{
  "id": "rem-steady-state-questions",
  "level": "2",
  "url": "sec-markov-chains.html#rem-steady-state-questions",
  "type": "Remark",
  "number": "9.4",
  "title": "Steady State.",
  "body": " Steady State  Sometimes, as in the example of the customer who ate lunch in restaurant or ( ), the state vectors converge to a particular vector, called the steady state vector.    How do we know if a Markov chain has a steady state vector?  If a Markov chain has a steady state vector, how do we find it?  First we need to learn about regular and stochastic matrices.  "
},
{
  "id": "def-regular-matrix",
  "level": "2",
  "url": "sec-markov-chains.html#def-regular-matrix",
  "type": "Definition",
  "number": "9.5",
  "title": "Regular Matrix.",
  "body": " Regular Matrix   The matrix is a regular matrix if, for some integer , all entries of are strictly positive.   "
},
{
  "id": "eg-regular",
  "level": "2",
  "url": "sec-markov-chains.html#eg-regular",
  "type": "Example",
  "number": "9.6",
  "title": "A Regular Matrix.",
  "body": " A Regular Matrix   Show that is a regular matrix.     is a regular matrix, since and all the entries of are positive.   "
},
{
  "id": "eg-not-regular",
  "level": "2",
  "url": "sec-markov-chains.html#eg-not-regular",
  "type": "Example",
  "number": "9.7",
  "title": "A Matrix That Is Not Regular.",
  "body": " A Matrix That Is Not Regular   Show that is not regular.     is not regular, since , , , and so on. In other words, hence always has zeros as its entries.   "
},
{
  "id": "def-stochastic-matrix",
  "level": "2",
  "url": "sec-markov-chains.html#def-stochastic-matrix",
  "type": "Definition",
  "number": "9.8",
  "title": "Stochastic Matrix.",
  "body": " Stochastic Matrix   A square matrix is a stochastic matrix if its columns are probability vectors, i.e., each column has nonnegative entries summing to .   "
},
{
  "id": "rem-general-2x2-stochastic",
  "level": "2",
  "url": "sec-markov-chains.html#rem-general-2x2-stochastic",
  "type": "Remark",
  "number": "9.9",
  "title": "A General <span class=\"process-math\">\\(2 \\times 2\\)<\/span> Stochastic Matrix.",
  "body": " A General Stochastic Matrix  As an example, consider a stochastic matrix whose entries are all nonzero:   "
},
{
  "id": "eg-stochastic-preserves-sum",
  "level": "2",
  "url": "sec-markov-chains.html#eg-stochastic-preserves-sum",
  "type": "Example",
  "number": "9.10",
  "title": "Stochastic Matrices Preserve Sums.",
  "body": " Stochastic Matrices Preserve Sums   Show that stochastic matrices ( ) preserve the sum of entries when acting on vectors in .    Assume is a stochastic matrix and . Then the th entry of is and so the sum of entries of . The inner sum equals one since is stochastic.   "
},
{
  "id": "eg-stochastic-eigenvalue-one",
  "level": "2",
  "url": "sec-markov-chains.html#eg-stochastic-eigenvalue-one",
  "type": "Example",
  "number": "9.11",
  "title": "Every Stochastic Matrix Has Eigenvalue One.",
  "body": " Every Stochastic Matrix Has Eigenvalue One   Show that every stochastic matrix has eigenvalue one.     (I) Note that is an eigenvector of with eigenvalue one. For example, with , Note that each entry of is equal to the sum of entries in a column of , and since the columns of are probability vectors, they add up to one.   (II) Also, by , , which means and have the same eigenvalues.  From (I) and (II): has eigenvalue one.   "
},
{
  "id": "eg-stochastic-eigenvalue-bound",
  "level": "2",
  "url": "sec-markov-chains.html#eg-stochastic-eigenvalue-bound",
  "type": "Example",
  "number": "9.12",
  "title": "Eigenvalues of a Stochastic Matrix Satisfy <span class=\"process-math\">\\(|\\lambda| \\leq 1\\)<\/span>.",
  "body": " Eigenvalues of a Stochastic Matrix Satisfy   Show that eigenvalues of a stochastic matrix satisfy .    Assume is an eigenvector of with eigenvalue , and assume that is the entry of with largest absolute value, so for all .  Writing so that , and focusing on the th entry of , where the first inequality holds because the absolute value of a sum is at most the sum of absolute values, and the last step uses that is stochastic.  Therefore and hence . Finally, since and have the same eigenvalues ( ), we have completed the proof.   "
},
{
  "id": "thm-unique-steady-state",
  "level": "2",
  "url": "sec-markov-chains.html#thm-unique-steady-state",
  "type": "Theorem",
  "number": "9.13",
  "title": "Existence of a Unique Steady State.",
  "body": " Existence of a Unique Steady State   If the transition matrix of a Markov chain is a regular ( ) stochastic ( ) matrix, then it has a unique steady state.    We prove this for matrices in . The proof for larger matrices is not given in these notes.   "
},
{
  "id": "thm-finding-steady-state",
  "level": "2",
  "url": "sec-markov-chains.html#thm-finding-steady-state",
  "type": "Theorem",
  "number": "9.14",
  "title": "Finding the Steady State.",
  "body": " Finding the Steady State   If an regular stochastic matrix is the transition matrix of a Markov chain, then the steady state vector can be found by solving for a probability vector .    For matrices this is also proved in : the steady state is the eigenvector of for the eigenvalue whose entries add up to .   "
},
{
  "id": "eg-steady-state-alice",
  "level": "2",
  "url": "sec-markov-chains.html#eg-steady-state-alice",
  "type": "Example",
  "number": "9.15",
  "title": "The Steady State for Alice’s Lunch.",
  "body": " The Steady State for Alice's Lunch   Does the matrix have a unique steady state vector? If so, find the steady state vector.     (I)  is a stochastic matrix ( ), since the sum of entries in each column is equal to one.   (II)  is a regular matrix ( ), since and all the entries of are positive.  From (I) and (II), has a unique steady state vector, by .  To find it, as in , solve , or , for :   Now, remember that entries of the state represent Alice's probabilities of eating at restaurants and , hence they must add up to one: so the steady state is Note that this is the same result that we got numerically earlier in .   "
},
{
  "id": "eg-two-by-two-steady-state-proof",
  "level": "2",
  "url": "sec-markov-chains.html#eg-two-by-two-steady-state-proof",
  "type": "Example",
  "number": "9.16",
  "title": "Why the Steady State Is Reached.",
  "body": " Why the Steady State Is Reached   Prove the following statement: if is a regular transition matrix then has a steady state vector and furthermore for any initial vector we have .    A stochastic matrix is of the form Note that if , then and alternates between and , hence is not regular. Also, if , then , which is clearly not regular. Therefore, we can ignore these two cases.  To compute , we first diagonalize ( ). Computing the eigenvalues and the eigenvectors gives Then, by ,   Now , since and therefore . Therefore   Now, if the initial probability vector is , then which is the probability vector corresponding to eigenvector with eigenvalue one, and is independent of .   Summary.   is a regular stochastic matrix.  is an initial probability vector.    is a probability eigenvector of corresponding to eigenvalue one.    The steady state vector is : . This means that to find the steady state vector of , we can find the eigenvector corresponding to eigenvalue one and normalize it.      "
},
{
  "id": "sec-more-markov",
  "level": "1",
  "url": "sec-more-markov.html",
  "type": "Section",
  "number": "9.2",
  "title": "Long-Run Behaviour: Two More Examples",
  "body": " Long-Run Behaviour: Two More Examples   When a matrix is diagonalizable, writing the initial state in a basis of eigenvectors ( ) makes the long-run behaviour transparent: the term belonging to the largest eigenvalue dominates, and everything else decays.    Truck Rentals   A truck rental company has locations, where you can rent moving trucks. You can return them to any location. For simplicity, suppose that every customer returns their truck the next day. Let be the vector whose entries are the number of trucks in locations , , and , respectively. Let be the matrix whose -entry is the probability that a customer renting a truck from location returns it to location . Consider Assume that initially the trucks are distributed in the locations as , and find out the percentages of trucks that will be distributed in each location in the long run.    Expanding and factoring gives Here is the dominant eigenvalue .   For : row reducing gives   Similarly, for the other eigenvalues we find The set is linearly independent since the are eigenvectors of for distinct eigenvalues ( ). Hence we can write and    (I) When , the dominant term is , since and so those terms decay to zero.   (II) In this problem , which means . Therefore In the long run the trucks distribute themselves as , , and among the three locations, which is about , , and of the trucks.     An Owl Population   Consider an owl population of adult females and juvenile females. As biologists, we wish to study the growth of the population having determined the following.   The number of juvenile females hatched in any year is twice the number of adult females in the previous year.   Half the adult females in any year survive to the next year.   One quarter of the juvenile females in any year survive to adulthood.   Will the owls survive?    Let be the number of adult females after years and let be the number of juvenile females after years. The three conditions say   Writing the state vector after years as with , we get   The matrix has two eigenvalues and , with eigenvectors and . Hence   Therefore, by ,   We can also approximate directly from the dominant eigenvalue. Writing , so which agrees with our previous result as .  So the owls survive: since , the population neither grows without bound nor dies out, but settles at roughly adult and juvenile females.    "
},
{
  "id": "eg-truck-rental",
  "level": "2",
  "url": "sec-more-markov.html#eg-truck-rental",
  "type": "Example",
  "number": "9.17",
  "title": "Truck Rentals.",
  "body": " Truck Rentals   A truck rental company has locations, where you can rent moving trucks. You can return them to any location. For simplicity, suppose that every customer returns their truck the next day. Let be the vector whose entries are the number of trucks in locations , , and , respectively. Let be the matrix whose -entry is the probability that a customer renting a truck from location returns it to location . Consider Assume that initially the trucks are distributed in the locations as , and find out the percentages of trucks that will be distributed in each location in the long run.    Expanding and factoring gives Here is the dominant eigenvalue .   For : row reducing gives   Similarly, for the other eigenvalues we find The set is linearly independent since the are eigenvectors of for distinct eigenvalues ( ). Hence we can write and    (I) When , the dominant term is , since and so those terms decay to zero.   (II) In this problem , which means . Therefore In the long run the trucks distribute themselves as , , and among the three locations, which is about , , and of the trucks.   "
},
{
  "id": "eg-owls",
  "level": "2",
  "url": "sec-more-markov.html#eg-owls",
  "type": "Example",
  "number": "9.18",
  "title": "An Owl Population.",
  "body": " An Owl Population   Consider an owl population of adult females and juvenile females. As biologists, we wish to study the growth of the population having determined the following.   The number of juvenile females hatched in any year is twice the number of adult females in the previous year.   Half the adult females in any year survive to the next year.   One quarter of the juvenile females in any year survive to adulthood.   Will the owls survive?    Let be the number of adult females after years and let be the number of juvenile females after years. The three conditions say   Writing the state vector after years as with , we get   The matrix has two eigenvalues and , with eigenvectors and . Hence   Therefore, by ,   We can also approximate directly from the dominant eigenvalue. Writing , so which agrees with our previous result as .  So the owls survive: since , the population neither grows without bound nor dies out, but settles at roughly adult and juvenile females.   "
},
{
  "id": "sec-epidemic-sage",
  "level": "1",
  "url": "sec-epidemic-sage.html",
  "type": "Section",
  "number": "9.3",
  "title": "Epidemic Dynamics",
  "body": " Epidemic Dynamics   In this section we model the spread of a disease through a population as a Markov chain, and we use the computer algebra system Sage to simulate the model and plot how the population evolves over time. In the process we will revisit the main themes of this chapter: transition matrices, stochastic matrices, steady states, and eigenvalues.    The Model  A disease is introduced into a population. In each period (say, days) we count the fraction of the population that is in four different infection states:    Susceptible. These individuals can acquire the disease the next day.    Infected. These individuals have the disease.     Recovered (and immune). These individuals had the disease and survived, and now have immunity.     Deceased. These individuals had the disease, and unfortunately died from it.     Let , , , and be the fractions of the population in each of the four states on day , and collect them into the state vector For example, means that on day , of the population is susceptible, is infected, is recovered and immune, and has died from the disease. Note that the entries of are nonnegative and add up to one, so is a probability vector.  Our model assumes the following happens over each day.    of the susceptible population will acquire the disease. (The other will remain susceptible.)     of the infected population will die from the disease, will recover and acquire immunity, and will recover and not acquire immunity (and therefore, become susceptible). The remaining will remain infected.    Those who have recovered with immunity and those who have died remain in those states.     Let us translate these rules into equations. Tomorrow's susceptible individuals are today's susceptible individuals who did not become infected, which is , plus today's infected individuals who recovered without immunity, which is . Tomorrow's infected individuals are those who remain infected, , plus the susceptible individuals who acquire the disease, . Similar arguments for the last two states give the system We put these together in matrix form as , where the transition matrix is   Each column of is a probability vector, so is a stochastic matrix as in . We will simulate the model starting from : everyone is susceptible, and the disease is about to be introduced. Iterating by hand for hundreds of days is hopeless, so we hand the iteration to Sage.    Setting Up the Model in Sage  Each block of code below is an interactive Sage cell : press Evaluate to run it in your browser. (You can also copy the code into the Sage cell server or a CoCalc worksheet.) Within a single page the cells share their variables, but they must be evaluated in order, so run each cell as you reach it.   Step 1: enter and . In Sage, matrix(QQ, [...]) builds a matrix from a list of rows, and vector(QQ, [...]) builds a vector. The ring QQ tells Sage to store the entries as exact rational numbers, so no rounding errors accumulate during the iteration.    Step 2: check that is stochastic. Before simulating, it is good practice to make sure we typed the matrix correctly. The command below computes the sum of the entries of each column of ; every sum should equal one.    Step 3: compute the first few days. Matrix-vector multiplication in Sage is written T*S , so one day of the epidemic is one multiplication. The loop below computes ; the method .n(digits=4) displays each exact answer as a decimal with four significant digits.   Check the first line against the model: after one day we expect , since on day zero there is nobody infected yet, and of the susceptible population acquires the disease.    Simulating and Plotting the Epidemic   Step 4: simulate days and plot the four fractions. To draw the graphs we store the whole history of the simulation: the list history holds , where each new state is obtained by multiplying the previous one ( history[-1] is the last entry of the list) by . Then, for each state , the command line plots the points for and connects them with a curve. (In Sage, list and vector indices start at zero, so the entry is written history[k][j-1] ; the loop variable j below runs through .) Adding the four plots combines them into a single figure with a legend.   You should see the susceptible fraction decay from one towards zero, the infected fraction rise to a peak of roughly around day and then die out, and the recovered and deceased fractions climb towards limiting values. The simulation shows that after around days, the state converges to one with a little under of the population deceased, and the remaining population immune.    The Long Run   Step 5: where does the epidemic end? The plot suggests that the state vectors converge. To see the limit numerically, ask Sage for a state far in the future, say .   So in the long run about of the population ends up recovered and immune, and about deceased. (In you will show that the exact limits are and .)   Step 6: compare with the eigenvalue point of view. By , the stochastic matrix must have eigenvalue one. Let us ask Sage for all the eigenvalues and eigenvectors of . The command below returns a list of triples (eigenvalue, [eigenvectors], multiplicity) .   Sage reports the eigenvalue with multiplicity two , together with the two independent eigenvectors and two further eigenvalues with absolute value less than one. This is consistent with what the simulation showed: the states everyone recovered and everyone deceased are both fixed by , and so is any probability vector built from them. The epidemic therefore has infinitely many steady states, and which one the population converges to depends on the initial state .   Why the Steady State Is Not Unique  Does this contradict ? No: that theorem assumes the transition matrix is regular , and is not. However high the power , its third and fourth columns remain and (recovered and deceased individuals never leave their states), so always has zero entries. You can confirm this in Sage by evaluating, say, T^50 .       Rerun the simulation of with the initial state . Do the state vectors still converge? Do they converge to the same limit as before? Explain how your answer is consistent with .      Suppose a vaccine becomes available, and each day of the susceptible population is vaccinated, acquiring immunity without ever being infected (so vaccinated individuals move directly from susceptible to recovered). Modify the equations of the model, write down the new transition matrix, and adapt your Sage simulation. How does the graph change, and what fraction of the population is deceased in the long run?      Show that with , the deceased fraction converges to exactly , and the recovered fraction to exactly .    Each day, is added to the deceased fraction and to the recovered fraction, so their limits are and in the ratio . Since eventually everyone is either recovered or deceased, the two limits add up to one.      Use your history list from the simulation to find the day on which the infected fraction peaks, and the value of the peak. (Try max((history[k][1], k) for k in range(N + 1)) , which compares the pairs .)     "
},
{
  "id": "p-epidemic-states",
  "level": "2",
  "url": "sec-epidemic-sage.html#p-epidemic-states",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Susceptible. Infected. Recovered Deceased. "
},
{
  "id": "subsec-epidemic-sage-setup-2",
  "level": "2",
  "url": "sec-epidemic-sage.html#subsec-epidemic-sage-setup-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Sage cell Evaluate "
},
{
  "id": "subsec-epidemic-sage-setup-3",
  "level": "2",
  "url": "sec-epidemic-sage.html#subsec-epidemic-sage-setup-3",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Step 1: enter and . "
},
{
  "id": "subsec-epidemic-sage-setup-5",
  "level": "2",
  "url": "sec-epidemic-sage.html#subsec-epidemic-sage-setup-5",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Step 2: check that is stochastic. "
},
{
  "id": "subsec-epidemic-sage-setup-7",
  "level": "2",
  "url": "sec-epidemic-sage.html#subsec-epidemic-sage-setup-7",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Step 3: compute the first few days. "
},
{
  "id": "subsec-epidemic-sage-plot-2",
  "level": "2",
  "url": "sec-epidemic-sage.html#subsec-epidemic-sage-plot-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Step 4: simulate days and plot the four fractions. "
},
{
  "id": "subsec-epidemic-long-run-2",
  "level": "2",
  "url": "sec-epidemic-sage.html#subsec-epidemic-long-run-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Step 5: where does the epidemic end? "
},
{
  "id": "subsec-epidemic-long-run-5",
  "level": "2",
  "url": "sec-epidemic-sage.html#subsec-epidemic-long-run-5",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Step 6: compare with the eigenvalue point of view. "
},
{
  "id": "rem-epidemic-not-regular",
  "level": "2",
  "url": "sec-epidemic-sage.html#rem-epidemic-not-regular",
  "type": "Remark",
  "number": "9.19",
  "title": "Why the Steady State Is Not Unique.",
  "body": " Why the Steady State Is Not Unique  Does this contradict ? No: that theorem assumes the transition matrix is regular , and is not. However high the power , its third and fourth columns remain and (recovered and deceased individuals never leave their states), so always has zero entries. You can confirm this in Sage by evaluating, say, T^50 .  "
},
{
  "id": "exer-epidemic-initial-state",
  "level": "2",
  "url": "sec-epidemic-sage.html#exer-epidemic-initial-state",
  "type": "Exercise",
  "number": "9.3.5.1",
  "title": "",
  "body": "  Rerun the simulation of with the initial state . Do the state vectors still converge? Do they converge to the same limit as before? Explain how your answer is consistent with .   "
},
{
  "id": "exer-epidemic-vaccination",
  "level": "2",
  "url": "sec-epidemic-sage.html#exer-epidemic-vaccination",
  "type": "Exercise",
  "number": "9.3.5.2",
  "title": "",
  "body": "  Suppose a vaccine becomes available, and each day of the susceptible population is vaccinated, acquiring immunity without ever being infected (so vaccinated individuals move directly from susceptible to recovered). Modify the equations of the model, write down the new transition matrix, and adapt your Sage simulation. How does the graph change, and what fraction of the population is deceased in the long run?   "
},
{
  "id": "exer-epidemic-exact-limit",
  "level": "2",
  "url": "sec-epidemic-sage.html#exer-epidemic-exact-limit",
  "type": "Exercise",
  "number": "9.3.5.3",
  "title": "",
  "body": "  Show that with , the deceased fraction converges to exactly , and the recovered fraction to exactly .    Each day, is added to the deceased fraction and to the recovered fraction, so their limits are and in the ratio . Since eventually everyone is either recovered or deceased, the two limits add up to one.   "
},
{
  "id": "exer-epidemic-peak",
  "level": "2",
  "url": "sec-epidemic-sage.html#exer-epidemic-peak",
  "type": "Exercise",
  "number": "9.3.5.4",
  "title": "",
  "body": "  Use your history list from the simulation to find the day on which the infected fraction peaks, and the value of the peak. (Try max((history[k][1], k) for k in range(N + 1)) , which compares the pairs .)   "
},
{
  "id": "sec-pagerank",
  "level": "1",
  "url": "sec-pagerank.html",
  "type": "Section",
  "number": "9.4",
  "title": "The PageRank Algorithm: The 25 Billion Dollar Eigenvector",
  "body": " The PageRank Algorithm: The 25 Billion Dollar Eigenvector   The PageRank algorithm is one of many algorithms that Google uses to determine the relative importance of a webpage. In 1998, Brin and Page posed the original formulation and subsequent solution of the PageRank problem in the Markov chain realm. Google owes its success partly to its PageRank algorithm, which enables ranking the pages and thereby presenting to the user the most relevant and helpful pages first. Here, we will study a simplified version of this algorithm.  The PageRank algorithm models the internet with a directed graph. Each webpage is a node, and there is an edge from node to node if page links to page . Let be the websites linking to page and let be the websites that page links to.  The PageRank algorithm ranks pages by how many other pages link to them. A link from a more important page counts more than one from a less important page. For example, in we would expect node to have a very high rank because six of the other seven nodes link to it. Consequently, we would expect node to have a fairly high rank because node links to it, even though node is the only node to do so.    This directed graph describes the links between webpages.                        0     1     2     3     4     5     6     7                                       The Notation at Work  For example, in , Also, we will use the notation to represent the number of webpages that page links to. For example, .    The Random Surfer  The PageRank algorithm assumes that a surfer chooses a starting webpage randomly. Then, if the surfer is at page , they randomly select a page from to visit next. This means that the surfer's chance of being on page at time is determined by where they were at time .   Question 1   A surfer starts by choosing a webpage randomly. Suppose the internet has webpages, and let be the likelihood that the surfer is on page at time . What are the probabilities and ?     The sum runs over the in-linking pages, and the denominator is the number of out-links of the linking page .   Key ideas.    A page is highly ranked if it is cited often by other pages. The importance of page increases if it is linked to from page .    Also, the increment in the importance of page should depend on the importance of the linking page ; the increment in the importance of page should be inversely proportional to the number of out-links from page , which is denoted by .        Question 2   Find .    Since , , and , and pages , , are the ones linking to page ,      Question 3   For the graph in , find a matrix which will represent the evolution of probabilities from time to time .    Reading each column as the out-links of page , For example, row reproduces .     Check it in Sage. As in , you can confirm these computations with the interactive Sage cells below: press Evaluate to run one. The cells on this page share their variables, so run them in order. The cell below enters , computes one step from the uniform start , and then computes the sum of each column of .   Notice that every column of sums to one except column , which sums to zero: is not a stochastic matrix ( ), because page is a dangling page. This is exactly the problem addressed next.    Pages with No Outbound Links  On the Internet many pages are dangling or sink links , without any outbound links. What happens to the random surfer who visits such a page? The simplest thing is to imagine that the surfer chooses the next page entirely at random.   Question 4   Modify the directed graph of and the probabilities assuming that surfers visiting a page with no outbound link will choose another page at random.    Page is the dangling node, so we replace its column of zeros by a column of s: The probability for page gains an additional term: Now is column stochastic and will preserve probabilities ( ).     Check it in Sage. The cell below builds from by replacing column with a column of s, and then verifies that every column of now sums to one, i.e. that is stochastic. (It uses H0 from the previous cell, so evaluate that one first.)     Making the Model More Realistic (Adding Boredom)  Previously we assumed that the current page must link to the next page. However, the model is more realistic if we assume that the surfer sometimes gets bored and randomly picks a new starting page.   Question 5   Denote the probability that a surfer stays interested at time step by a constant , called the damping factor . How would the probabilities be modified?     since with probability the surfer loses interest and will choose another page at random.     Question 6   Express the result of as a matrix equation and show that it represents a Markov chain whose transition matrix is regular ( ) and stochastic ( ).     where the second step uses that the entries of sum to one.  Note that is a stochastic matrix and is also a stochastic matrix. Therefore is also a stochastic matrix: Also, it is obvious that is a regular matrix when , since every entry is then strictly positive.     Question 7   Choose and find the steady state of the Markov chain derived in for the example shown in .    With we calculate the eigenvector corresponding to eigenvalue one ( ), normalized to be a probability vector:   As expected, page has the highest rank. Page has a higher rank than page , because it has been linked to by the highest ranked page (page ). The above probability vector provides a comparison between the importance of the webpages.     Check it in Sage. The cell below builds with , where ones_matrix(QQ, N, N) is the matrix of ones. Since is a regular stochastic matrix, guarantees a unique steady state, and by we can reach it by iterating from any starting probability vector. The cell computes from the uniform start; compare the output with above. (It uses H from the previous cell, so evaluate that one first.)   Alternatively, following , we can find the steady state directly by solving : the command (T - 1).right_kernel() computes the null space of , and dividing its basis vector by the sum of its entries normalizes it into a probability vector.   Both computations agree with the ranking found above: page first, page second. As an experiment, try changing the damping factor to or in the first cell and re-running both cells. Does the ranking of the pages change?   "
},
{
  "id": "fig-pagerank-graph",
  "level": "2",
  "url": "sec-pagerank.html#fig-pagerank-graph",
  "type": "Figure",
  "number": "9.20",
  "title": "",
  "body": " This directed graph describes the links between webpages.                        0     1     2     3     4     5     6     7                                     "
},
{
  "id": "rem-in-out-notation",
  "level": "2",
  "url": "sec-pagerank.html#rem-in-out-notation",
  "type": "Remark",
  "number": "9.21",
  "title": "The Notation at Work.",
  "body": " The Notation at Work  For example, in , Also, we will use the notation to represent the number of webpages that page links to. For example, .  "
},
{
  "id": "eg-pagerank-q1",
  "level": "2",
  "url": "sec-pagerank.html#eg-pagerank-q1",
  "type": "Example",
  "number": "9.22",
  "title": "Question 1.",
  "body": " Question 1   A surfer starts by choosing a webpage randomly. Suppose the internet has webpages, and let be the likelihood that the surfer is on page at time . What are the probabilities and ?     The sum runs over the in-linking pages, and the denominator is the number of out-links of the linking page .   Key ideas.    A page is highly ranked if it is cited often by other pages. The importance of page increases if it is linked to from page .    Also, the increment in the importance of page should depend on the importance of the linking page ; the increment in the importance of page should be inversely proportional to the number of out-links from page , which is denoted by .      "
},
{
  "id": "eg-pagerank-q2",
  "level": "2",
  "url": "sec-pagerank.html#eg-pagerank-q2",
  "type": "Example",
  "number": "9.23",
  "title": "Question 2.",
  "body": " Question 2   Find .    Since , , and , and pages , , are the ones linking to page ,    "
},
{
  "id": "eg-pagerank-q3",
  "level": "2",
  "url": "sec-pagerank.html#eg-pagerank-q3",
  "type": "Example",
  "number": "9.24",
  "title": "Question 3.",
  "body": " Question 3   For the graph in , find a matrix which will represent the evolution of probabilities from time to time .    Reading each column as the out-links of page , For example, row reproduces .   "
},
{
  "id": "subsec-pagerank-probabilities-6",
  "level": "2",
  "url": "sec-pagerank.html#subsec-pagerank-probabilities-6",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Check it in Sage. Evaluate "
},
{
  "id": "p-dangling-pages",
  "level": "2",
  "url": "sec-pagerank.html#p-dangling-pages",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "dangling sink links "
},
{
  "id": "eg-pagerank-q4",
  "level": "2",
  "url": "sec-pagerank.html#eg-pagerank-q4",
  "type": "Example",
  "number": "9.25",
  "title": "Question 4.",
  "body": " Question 4   Modify the directed graph of and the probabilities assuming that surfers visiting a page with no outbound link will choose another page at random.    Page is the dangling node, so we replace its column of zeros by a column of s: The probability for page gains an additional term: Now is column stochastic and will preserve probabilities ( ).   "
},
{
  "id": "subsec-dangling-links-4",
  "level": "2",
  "url": "sec-pagerank.html#subsec-dangling-links-4",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Check it in Sage. "
},
{
  "id": "eg-pagerank-q5",
  "level": "2",
  "url": "sec-pagerank.html#eg-pagerank-q5",
  "type": "Example",
  "number": "9.26",
  "title": "Question 5.",
  "body": " Question 5   Denote the probability that a surfer stays interested at time step by a constant , called the damping factor . How would the probabilities be modified?     since with probability the surfer loses interest and will choose another page at random.   "
},
{
  "id": "eg-pagerank-q6",
  "level": "2",
  "url": "sec-pagerank.html#eg-pagerank-q6",
  "type": "Example",
  "number": "9.27",
  "title": "Question 6.",
  "body": " Question 6   Express the result of as a matrix equation and show that it represents a Markov chain whose transition matrix is regular ( ) and stochastic ( ).     where the second step uses that the entries of sum to one.  Note that is a stochastic matrix and is also a stochastic matrix. Therefore is also a stochastic matrix: Also, it is obvious that is a regular matrix when , since every entry is then strictly positive.   "
},
{
  "id": "eg-pagerank-q7",
  "level": "2",
  "url": "sec-pagerank.html#eg-pagerank-q7",
  "type": "Example",
  "number": "9.28",
  "title": "Question 7.",
  "body": " Question 7   Choose and find the steady state of the Markov chain derived in for the example shown in .    With we calculate the eigenvector corresponding to eigenvalue one ( ), normalized to be a probability vector:   As expected, page has the highest rank. Page has a higher rank than page , because it has been linked to by the highest ranked page (page ). The above probability vector provides a comparison between the importance of the webpages.   "
},
{
  "id": "subsec-damping-6",
  "level": "2",
  "url": "sec-pagerank.html#subsec-damping-6",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Check it in Sage. "
},
{
  "id": "sec-coupled-oscillators",
  "level": "1",
  "url": "sec-coupled-oscillators.html",
  "type": "Section",
  "number": "9.5",
  "title": "Coupled Oscillators and Normal Modes",
  "body": " Coupled Oscillators and Normal Modes   Our applications so far have used eigenvalues to understand what happens when a matrix is applied over and over. This closing section turns to a genuinely physical problem two carts vibrating between two walls where diagonalization does something different: it takes two equations that are hopelessly tangled together and replaces them with two independent equations we already know how to solve. The eigenvectors turn out to be visible in the laboratory as special patterns of motion called normal modes , and the eigenvalues set their frequencies.  Before any formulas, watch the system move. The animation below tells the whole story of this section without a single equation: a general motion looks chaotic, two special starting shapes swing forever with a steady rhythm, and the chaotic motion is secretly just the two special ones added together.   Two identical carts coupled by three identical springs. Press play to watch the full story, or jump to a scene with the buttons: the messy general motion, the two simple patterns ( mode 1 and mode 2 ), and the punchline that the messy motion is their sum.      The Equations of Motion  Two carts, each of mass , sit on a frictionless track between two walls. Three identical springs, each with stiffness , connect wall to cart, cart to cart, and cart to wall. Write and for the displacement of each cart from its resting position, with the same direction counted as positive for both. When both displacements are zero, every spring is relaxed and nothing moves.  Now displace the carts and account for the forces, as in . A spring pushes or pulls in proportion to how much it is stretched, with proportionality constant . The first cart feels the outer spring on its left, stretched by , pulling it back with force ; it also feels the middle spring, whose length has changed by , pulling it forward with force . Newton's law mass times acceleration equals total force gives and the mirror-image argument for the second cart gives Here is the second derivative with respect to time, that is, the acceleration. The only fact from calculus we will need is that so cosines and sines of frequency reproduce themselves, scaled by , after two derivatives.   The two carts (a) at rest and (b) displaced by and , drawn with . Olive green arrows are forces from the outer springs and deep wine arrows are forces from the middle spring: the stretched left spring pulls the first cart back with magnitude , while the stretched middle spring pulls it forward with magnitude and pulls the second cart back equally hard; the compressed right spring pushes the second cart back with magnitude .                                      1     2     \\ell   \\text{(a) At rest: every spring is relaxed}                                  1     2     u_1     u_2     ku_1   k(u_2-u_1)     ku_2   k(u_2-u_1)   \\text{(b) Displaced by $u_1$ and $u_2$, with $0 \\lt u_1 \\lt u_2$}                                      The two equations are coupled : appears in the equation for and vice versa, because the middle spring ties the carts together. Neither equation can be solved on its own. But the system is begging to be written with a matrix. Collecting the displacements into and differentiating entrywise, All the physics the masses, the springs, the geometry is now stored in the single matrix .    Diagonalization Decouples the Equations  If were diagonal, the two equations would not talk to each other at all, and each would be the familiar equation of a single mass on a single spring. So we diagonalize. The characteristic polynomial of is so the eigenvalues are and , with corresponding eigenvectors Following , we assemble   Now use the change of coordinates from : take the eigenvectors as the coordinate directions. Define , so holds the coordinates of the displacement vector relative to the eigenvector basis. Substituting into the equation of motion and multiplying both sides by , since . Written out, the new system is The coupling is gone. Each equation involves only its own unknown, and each says that the unknown reproduces itself, negatively scaled, after two derivatives. By the calculus fact above, the solutions are cosines and sines: for constants determined by how the motion starts.  Translating back with , every motion of the two carts has the form This formula is the entire section in one line, and it is worth reading slowly alongside the animation in .      The slow mode. If the motion starts along the eigenvector , it stays along it forever: both carts swing in unison at frequency . Physically, moving both carts the same way leaves the middle spring at its natural length, so the coupling spring never acts each cart oscillates as if it felt only one outer spring, as shows. That is the mode 1 scene of the movie, where the middle spring stays quiet.     The fast mode. If the motion starts along , the carts swing in opposition at frequency . Now the middle spring is compressed and stretched by twice each cart's displacement, as shows, so every cart feels a stronger restoring force and vibrates faster the larger eigenvalue is precisely this extra stiffness. That is mode 2, where the middle spring works hardest.     Everything else. A general motion is not simple but it is a sum of the two simple ones, in exactly the way a general vector in is a combination of the two eigenvectors.      The slow mode, in two snapshots of the motion that starts along . Both carts are always displaced by the same amount in the same direction, so the distance between them and with it the length of the middle spring never changes. The coupling spring is therefore never stretched or compressed and exerts no force at all: each cart swings as though held by its outer spring alone, which is why this mode is the slower one, at frequency . Dashed lines mark the rest positions.                                      1     2     \\ell     u     u   \\text{(a) Both carts pushed right by the same amount: $u_1 = u_2 = u$}                                  1     2     \\ell     u     u   \\text{(b) Half a period later: both carts left by the same amount}                                        The fast mode, drawn to the same scale as : the motion that starts along . The carts are always displaced by in opposite directions, so the middle spring is squeezed and stretched by twice what either cart moves while both outer springs act together. Each cart is now pulled back by its own outer spring and by the middle spring, the restoring force is stronger than in the slow mode, and the carts vibrate faster: this extra stiffness is the larger eigenvalue , giving .                                      1     2     \\ell - 2u     u     u   \\text{(a) The carts move toward each other: $u_1 = u,\\ u_2 = -u$}                                  1     2     \\ell + 2u     u     u   \\text{(b) Half a period later: they move apart}                                       A motion in which both carts swing at a single frequency is called a normal mode of the system, and the frequencies of the two normal modes are its natural frequencies . The dictionary between the physics and the linear algebra is exact: normal modes are eigenvectors of , and each natural frequency is for the corresponding eigenvalue .    Solving a Specific Motion   Pull One Cart and Let Go   At time , the first cart is pulled one unit aside while the second is held at rest in place, and both are released from rest: in symbols, and . Find . This is exactly the messy motion of .    Since both carts start at rest, every sine coefficient vanishes: the derivative of the general solution at is , and since are linearly independent this is only when .  The cosine coefficients are the coordinates of the starting position in the eigenvector basis. We need which gives . Therefore or, cart by cart,   The formula explains everything the movie shows. The second cart starts at rest, but its two cosines drift out of step and it begins to swing while the first cart calms down: the carts trade energy back and forth through the middle spring. And because is irrational, the two cosines never return to step simultaneously the motion never exactly repeats itself, even though it is built from two perfectly periodic ingredients. The animation runs precisely this solution: equal parts of the slow mode and the fast mode, with frequencies in the ratio .     The Bigger Picture  Nothing here depended on having exactly two carts. A chain of carts, a vibrating molecule, a bridge deck, or a drumhead all lead to the same template: a coupled system for some matrix built from the stiffnesses, decoupled by diagonalizing . The eigenvectors are the shapes in which the structure likes to vibrate, and the square roots of the eigenvalues set the tones. This is why engineers computing the resonant frequencies of a building and chemists reading the infrared spectrum of a molecule are both, at bottom, finding eigenvalues.    "
},
{
  "id": "sec-coupled-oscillators-2-1",
  "level": "2",
  "url": "sec-coupled-oscillators.html#sec-coupled-oscillators-2-1",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "normal modes "
},
{
  "id": "fig-coupled-oscillators-movie",
  "level": "2",
  "url": "sec-coupled-oscillators.html#fig-coupled-oscillators-movie",
  "type": "Figure",
  "number": "9.29",
  "title": "",
  "body": " Two identical carts coupled by three identical springs. Press play to watch the full story, or jump to a scene with the buttons: the messy general motion, the two simple patterns ( mode 1 and mode 2 ), and the punchline that the messy motion is their sum.   "
},
{
  "id": "fig-spring-forces",
  "level": "2",
  "url": "sec-coupled-oscillators.html#fig-spring-forces",
  "type": "Figure",
  "number": "9.30",
  "title": "",
  "body": " The two carts (a) at rest and (b) displaced by and , drawn with . Olive green arrows are forces from the outer springs and deep wine arrows are forces from the middle spring: the stretched left spring pulls the first cart back with magnitude , while the stretched middle spring pulls it forward with magnitude and pulls the second cart back equally hard; the compressed right spring pushes the second cart back with magnitude .                                      1     2     \\ell   \\text{(a) At rest: every spring is relaxed}                                  1     2     u_1     u_2     ku_1   k(u_2-u_1)     ku_2   k(u_2-u_1)   \\text{(b) Displaced by $u_1$ and $u_2$, with $0 \\lt u_1 \\lt u_2$}                                     "
},
{
  "id": "subsec-oscillators-decoupling-5",
  "level": "2",
  "url": "sec-coupled-oscillators.html#subsec-oscillators-decoupling-5",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "The slow mode. The fast mode. Everything else. "
},
{
  "id": "fig-slow-mode",
  "level": "2",
  "url": "sec-coupled-oscillators.html#fig-slow-mode",
  "type": "Figure",
  "number": "9.31",
  "title": "",
  "body": " The slow mode, in two snapshots of the motion that starts along . Both carts are always displaced by the same amount in the same direction, so the distance between them and with it the length of the middle spring never changes. The coupling spring is therefore never stretched or compressed and exerts no force at all: each cart swings as though held by its outer spring alone, which is why this mode is the slower one, at frequency . Dashed lines mark the rest positions.                                      1     2     \\ell     u     u   \\text{(a) Both carts pushed right by the same amount: $u_1 = u_2 = u$}                                  1     2     \\ell     u     u   \\text{(b) Half a period later: both carts left by the same amount}                                      "
},
{
  "id": "fig-fast-mode",
  "level": "2",
  "url": "sec-coupled-oscillators.html#fig-fast-mode",
  "type": "Figure",
  "number": "9.32",
  "title": "",
  "body": " The fast mode, drawn to the same scale as : the motion that starts along . The carts are always displaced by in opposite directions, so the middle spring is squeezed and stretched by twice what either cart moves while both outer springs act together. Each cart is now pulled back by its own outer spring and by the middle spring, the restoring force is stronger than in the slow mode, and the carts vibrate faster: this extra stiffness is the larger eigenvalue , giving .                                      1     2     \\ell - 2u     u     u   \\text{(a) The carts move toward each other: $u_1 = u,\\ u_2 = -u$}                                  1     2     \\ell + 2u     u     u   \\text{(b) Half a period later: they move apart}                                      "
},
{
  "id": "p-normal-modes",
  "level": "2",
  "url": "sec-coupled-oscillators.html#p-normal-modes",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "normal mode natural frequencies "
},
{
  "id": "eg-coupled-oscillators-release",
  "level": "2",
  "url": "sec-coupled-oscillators.html#eg-coupled-oscillators-release",
  "type": "Example",
  "number": "9.33",
  "title": "Pull One Cart and Let Go.",
  "body": " Pull One Cart and Let Go   At time , the first cart is pulled one unit aside while the second is held at rest in place, and both are released from rest: in symbols, and . Find . This is exactly the messy motion of .    Since both carts start at rest, every sine coefficient vanishes: the derivative of the general solution at is , and since are linearly independent this is only when .  The cosine coefficients are the coordinates of the starting position in the eigenvector basis. We need which gives . Therefore or, cart by cart,   The formula explains everything the movie shows. The second cart starts at rest, but its two cosines drift out of step and it begins to swing while the first cart calms down: the carts trade energy back and forth through the middle spring. And because is irrational, the two cosines never return to step simultaneously the motion never exactly repeats itself, even though it is built from two perfectly periodic ingredients. The animation runs precisely this solution: equal parts of the slow mode and the fast mode, with frequencies in the ratio .   "
},
{
  "id": "rem-oscillators-bigger-picture",
  "level": "2",
  "url": "sec-coupled-oscillators.html#rem-oscillators-bigger-picture",
  "type": "Remark",
  "number": "9.34",
  "title": "The Bigger Picture.",
  "body": " The Bigger Picture  Nothing here depended on having exactly two carts. A chain of carts, a vibrating molecule, a bridge deck, or a drumhead all lead to the same template: a coupled system for some matrix built from the stiffnesses, decoupled by diagonalizing . The eigenvectors are the shapes in which the structure likes to vibrate, and the square roots of the eigenvalues set the tones. This is why engineers computing the resonant frequencies of a building and chemists reading the infrared spectrum of a molecule are both, at bottom, finding eigenvalues.  "
},
{
  "id": "sec-dot-product-rn",
  "level": "1",
  "url": "sec-dot-product-rn.html",
  "type": "Section",
  "number": "10.1",
  "title": "The Dot Product in <span class=\"process-math\">\\(\\R^n\\)<\/span>",
  "body": " The Dot Product in    introduced the dot product, length, and angle in ( ) in order to measure volume. This short section lifts those definitions to , where there is no picture to lean on but every formula survives unchanged, and it records the handful of algebraic rules that the rest of the chapter uses on every page.     Dot Product, Length, and Distance  Start where there is a picture. In the vector is the hypotenuse of a right triangle with legs and ( ), so the Pythagorean theorem gives    In the vector is the hypotenuse of a right triangle whose legs have lengths and .          |u_1|     |u_2|         \\vec{u}  \\|\\vec{u}\\|                 In apply the theorem twice. The shadow of on the floor has squared length , and itself is the hypotenuse of a right triangle whose legs are that shadow and a vertical segment of length ( ). So    In the Pythagorean theorem is used twice: once on the floor, for the shadow of , and once in the vertical triangle whose legs are the shadow and a segment of length . In the web version the picture can be rotated.    The three coordinate axes and a pale rectangle for the floor, the plane of the x-axis and the y-axis. A wine arrow u rises from the origin. On the floor, an olive segment of length the absolute value of u 1 runs along the x-axis, and a second olive segment of length the absolute value of u 2 runs from its end parallel to the y-axis; a small square marks the right angle between them. A mustard arrow from the origin to the end of the second segment is the shadow of u, the vector with entries u 1, u 2, 0. A dashed vertical segment of length the absolute value of u 3 joins the tip of the shadow to the tip of u, and a second small square marks the right angle between the shadow and this segment.      The right sides of and are both the dot product of with itself, and the dot product of , , is the same recipe with two different vectors: multiply matching coordinates and add.  Nothing in that recipe cares how many coordinates there are. already used this observation to measure the distance between two pictures ( ), which have one coordinate per pixel. In with there is no triangle to look at, so we turn the argument around: we take the formula as the definition , and then check that what it defines deserves the names length and perpendicular.    Dot Product, Length, and Distance   For and in , the dot product of and is the number The length (or norm ) of is and the distance between and is .     One Definition, Two Consequences  Read the definition in order. Only the dot product is defined from scratch. The length is defined from the dot product , and the distance is defined from the length . They are not three independent choices: once we have decided how to multiply two vectors, we are no longer free to decide how long a vector is or how far apart two vectors are. Everything this chapter proves about lengths and distances will be proved from the algebraic rules of the dot product listed next, and from nothing else. That is worth remembering, because it means the whole chapter transfers to any other product obeying the same rules.   A later section of this chapter cashes that promise for functions.    Rules for the Dot Product   For all in and every scalar :      (symmetry);     and , and in the same way in the second slot, and (linearity in each slot);     , and only when (positivity).       Parts (a) and (b) are the commutative and distributive laws for real numbers, applied one coordinate at a time. (The two rules for the second slot also follow from the two for the first slot and symmetry.) For (c), is a sum of squares, so it is never negative, and it is zero only when every is zero.    Two consequences of these rules are used so often that we record them as examples.   The Length of a Sum or a Difference   Show that for all and in ,     By definition, is the dot product of with itself. Expand it by linearity in each slot, exactly as a product of two sums of numbers is expanded: By symmetry the two middle terms are equal, and and , which gives .     The Length of a Scalar Multiple   Show that for every in and every scalar ,     By linearity in each slot, Both lengths are nonnegative, so taking square roots gives , because .    By , if then has length . A vector of length is called a unit vector , and is the unit vector in the direction of .   Computing in   Let and . Find , the two lengths, the distance between and , and the unit vector in the direction of .    Multiply matching coordinates and add: Next, and , so and . For the distance, As a check, predicts . Finally        Orthogonal Vectors and the Pythagorean Theorem  Is the length of really a length? In and we know it is, because we derived it from the Pythagorean theorem. In we cannot draw anything, but we can run an experiment.   Build a Right Triangle in      Choose any nonzero vector in . Make it up.    Find a nonzero vector with . This is one linear equation in the five unknowns , so it has four free variables and plenty of solutions.    Think of , , and as the three corners of a triangle. Two of its sides are and . The third side runs from the tip of to the tip of , so it is . Compute , , and .    Compare with .    Now replace by a vector that does not satisfy and repeat steps 3 and 4. By how much do the two numbers differ? Compare that difference with .       Here is one run of the experiment. Take Then and , while has And : the triangle in obeys the Pythagorean theorem, exactly as if we could see it ( ). For step 5, keep the same and take to be the vector of all ones. Now , the sum of the squares is , and . The two numbers differ by , which is exactly .   The triangle with corners , , . The picture is a cartoon of a triangle in , but the three numbers are exact.         \\vec{u}     \\vec{v}     \\vec{u}-\\vec{v}         \\vec{0}    \\|\\vec{u}\\|^2 = 15  \\|\\vec{v}\\|^2 = 31  \\|\\vec{u}-\\vec{v}\\|^2 = 46                   The cell below repeats the check for any pair you make up.   The experiment always comes out the same way, and step 5 shows why.   The Pythagorean Theorem in   For vectors and in , the following three statements are equivalent:     By , . The extra term vanishes exactly when .    So the pairs of vectors with are exactly the pairs whose triangle is a right triangle in the only sense available in : the squares of the two legs add up to the square of the third side. That is our reason for the next definition.   Orthogonal Vectors   Two vectors and in are orthogonal (or perpendicular ) if .    In and this agrees with the geometry we already know, because there a triangle satisfies the Pythagorean relation precisely when the angle between its legs is a right angle. In higher dimensions we have not yet said what an angle is . The formula of suggests the answer, but before it can be used as a definition we must know that the number lies between and , since otherwise it is not the cosine of anything. That is the content of the next theorem, which proved for pictures.   The Cauchy Schwarz Inequality   For all and in , with equality exactly when one of the two vectors is a scalar multiple of the other.    If both sides are . Otherwise set . Expanding by linearity, The left side is and , so . Equality holds exactly when , which says is a multiple of . This is the proof of , word for word. It uses only the three rules of .     Angle   The angle between two nonzero vectors and in is the number in with     With this definition exactly when , so orthogonal and at right angles say the same thing in every dimension. Notice the order of the logic, though. The angle is defined by the dot product, so it cannot be the reason the dot product is the right thing to study. The Pythagorean theorem is that reason.   An Angle in   Find the angle between and .    We have , , and , so     Two simple facts about orthogonality will be used repeatedly.   Orthogonal to a Spanning Set      The zero vector is orthogonal to every vector in , and it is the only vector orthogonal to itself.    If is orthogonal to each of , then is orthogonal to every vector in .       (a) for every , and forces by positivity. (b) By linearity, .       The Dot Product as a Matrix Product  A vector in is also an matrix, and its transpose ( ) is a matrix. Multiplying the row by the column gives a matrix whose single entry is ( ). Identifying a matrix with its entry, This innocent-looking identity is the bridge between the geometry of this chapter and the matrix algebra of ( ).   A Row Times a Column Is a Number   For the vectors and of , compute the matrix product and compare it with .    The transpose is a matrix and is a matrix, so their product is a matrix. Its only entry is the first (and only) row of times the first (and only) column of : The sum inside the brackets is the sum that computed in . So the two vectors give a single number, , and says no more than this. The order matters: , a column times a row, is a matrix and not a number.     What Computes   Let be an matrix with columns in , and let be a vector in . Then In words: the entries of are the dot products of with the columns of .    The rows of are . The th entry of is the th row of times , namely by .     Reading as Dot Products   Let and . Compute , and check that its entries are the dot products of with the columns of .     and indeed is the dot product of with the first column of , while is its dot product with the second.     Why Appears Everywhere   is the reason appears everywhere in the sections that follow. Whenever we want to say is perpendicular to all the columns of , we will be able to write the single equation instead.      Practice: The Dot Product in    Let and . Show that and are orthogonal, and verify the Pythagorean theorem for them.     . Also , , and has squared length .      Find the unit vector in the direction of .     , so .      Prove the parallelogram law : for all in .    Add the two versions of . The terms cancel.     "
},
{
  "id": "fig-length-r2",
  "level": "2",
  "url": "sec-dot-product-rn.html#fig-length-r2",
  "type": "Figure",
  "number": "10.1",
  "title": "",
  "body": " In the vector is the hypotenuse of a right triangle whose legs have lengths and .          |u_1|     |u_2|         \\vec{u}  \\|\\vec{u}\\|                "
},
{
  "id": "fig-length-r3",
  "level": "2",
  "url": "sec-dot-product-rn.html#fig-length-r3",
  "type": "Figure",
  "number": "10.2",
  "title": "",
  "body": " In the Pythagorean theorem is used twice: once on the floor, for the shadow of , and once in the vertical triangle whose legs are the shadow and a segment of length . In the web version the picture can be rotated.    The three coordinate axes and a pale rectangle for the floor, the plane of the x-axis and the y-axis. A wine arrow u rises from the origin. On the floor, an olive segment of length the absolute value of u 1 runs along the x-axis, and a second olive segment of length the absolute value of u 2 runs from its end parallel to the y-axis; a small square marks the right angle between them. A mustard arrow from the origin to the end of the second segment is the shadow of u, the vector with entries u 1, u 2, 0. A dashed vertical segment of length the absolute value of u 3 joins the tip of the shadow to the tip of u, and a second small square marks the right angle between the shadow and this segment.     "
},
{
  "id": "def-dot-product-rn",
  "level": "2",
  "url": "sec-dot-product-rn.html#def-dot-product-rn",
  "type": "Definition",
  "number": "10.3",
  "title": "Dot Product, Length, and Distance.",
  "body": " Dot Product, Length, and Distance   For and in , the dot product of and is the number The length (or norm ) of is and the distance between and is .   "
},
{
  "id": "rem-one-definition",
  "level": "2",
  "url": "sec-dot-product-rn.html#rem-one-definition",
  "type": "Remark",
  "number": "10.4",
  "title": "One Definition, Two Consequences.",
  "body": " One Definition, Two Consequences  Read the definition in order. Only the dot product is defined from scratch. The length is defined from the dot product , and the distance is defined from the length . They are not three independent choices: once we have decided how to multiply two vectors, we are no longer free to decide how long a vector is or how far apart two vectors are. Everything this chapter proves about lengths and distances will be proved from the algebraic rules of the dot product listed next, and from nothing else. That is worth remembering, because it means the whole chapter transfers to any other product obeying the same rules.   A later section of this chapter cashes that promise for functions.  "
},
{
  "id": "thm-dot-product-rules",
  "level": "2",
  "url": "sec-dot-product-rn.html#thm-dot-product-rules",
  "type": "Theorem",
  "number": "10.5",
  "title": "Rules for the Dot Product.",
  "body": " Rules for the Dot Product   For all in and every scalar :      (symmetry);     and , and in the same way in the second slot, and (linearity in each slot);     , and only when (positivity).       Parts (a) and (b) are the commutative and distributive laws for real numbers, applied one coordinate at a time. (The two rules for the second slot also follow from the two for the first slot and symmetry.) For (c), is a sum of squares, so it is never negative, and it is zero only when every is zero.   "
},
{
  "id": "eg-norm-of-sum",
  "level": "2",
  "url": "sec-dot-product-rn.html#eg-norm-of-sum",
  "type": "Example",
  "number": "10.6",
  "title": "The Length of a Sum or a Difference.",
  "body": " The Length of a Sum or a Difference   Show that for all and in ,     By definition, is the dot product of with itself. Expand it by linearity in each slot, exactly as a product of two sums of numbers is expanded: By symmetry the two middle terms are equal, and and , which gives .   "
},
{
  "id": "eg-norm-of-multiple",
  "level": "2",
  "url": "sec-dot-product-rn.html#eg-norm-of-multiple",
  "type": "Example",
  "number": "10.7",
  "title": "The Length of a Scalar Multiple.",
  "body": " The Length of a Scalar Multiple   Show that for every in and every scalar ,     By linearity in each slot, Both lengths are nonnegative, so taking square roots gives , because .   "
},
{
  "id": "p-unit-vector",
  "level": "2",
  "url": "sec-dot-product-rn.html#p-unit-vector",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "unit vector "
},
{
  "id": "eg-computing-r4",
  "level": "2",
  "url": "sec-dot-product-rn.html#eg-computing-r4",
  "type": "Example",
  "number": "10.8",
  "title": "Computing in <span class=\"process-math\">\\(\\R^4\\)<\/span>.",
  "body": " Computing in   Let and . Find , the two lengths, the distance between and , and the unit vector in the direction of .    Multiply matching coordinates and add: Next, and , so and . For the distance, As a check, predicts . Finally    "
},
{
  "id": "act-right-triangle-r5",
  "level": "2",
  "url": "sec-dot-product-rn.html#act-right-triangle-r5",
  "type": "Activity",
  "number": "10.9",
  "title": "Build a Right Triangle in <span class=\"process-math\">\\(\\R^5\\)<\/span>.",
  "body": " Build a Right Triangle in      Choose any nonzero vector in . Make it up.    Find a nonzero vector with . This is one linear equation in the five unknowns , so it has four free variables and plenty of solutions.    Think of , , and as the three corners of a triangle. Two of its sides are and . The third side runs from the tip of to the tip of , so it is . Compute , , and .    Compare with .    Now replace by a vector that does not satisfy and repeat steps 3 and 4. By how much do the two numbers differ? Compare that difference with .      "
},
{
  "id": "fig-triangle-r5",
  "level": "2",
  "url": "sec-dot-product-rn.html#fig-triangle-r5",
  "type": "Figure",
  "number": "10.10",
  "title": "",
  "body": " The triangle with corners , , . The picture is a cartoon of a triangle in , but the three numbers are exact.         \\vec{u}     \\vec{v}     \\vec{u}-\\vec{v}         \\vec{0}    \\|\\vec{u}\\|^2 = 15  \\|\\vec{v}\\|^2 = 31  \\|\\vec{u}-\\vec{v}\\|^2 = 46                  "
},
{
  "id": "thm-pythagorean-rn",
  "level": "2",
  "url": "sec-dot-product-rn.html#thm-pythagorean-rn",
  "type": "Theorem",
  "number": "10.11",
  "title": "The Pythagorean Theorem in <span class=\"process-math\">\\(\\R^n\\)<\/span>.",
  "body": " The Pythagorean Theorem in   For vectors and in , the following three statements are equivalent:     By , . The extra term vanishes exactly when .   "
},
{
  "id": "def-orthogonal-vectors",
  "level": "2",
  "url": "sec-dot-product-rn.html#def-orthogonal-vectors",
  "type": "Definition",
  "number": "10.12",
  "title": "Orthogonal Vectors.",
  "body": " Orthogonal Vectors   Two vectors and in are orthogonal (or perpendicular ) if .   "
},
{
  "id": "thm-cauchy-schwarz",
  "level": "2",
  "url": "sec-dot-product-rn.html#thm-cauchy-schwarz",
  "type": "Theorem",
  "number": "10.13",
  "title": "The Cauchy–Schwarz Inequality.",
  "body": " The Cauchy Schwarz Inequality   For all and in , with equality exactly when one of the two vectors is a scalar multiple of the other.    If both sides are . Otherwise set . Expanding by linearity, The left side is and , so . Equality holds exactly when , which says is a multiple of . This is the proof of , word for word. It uses only the three rules of .   "
},
{
  "id": "def-angle-rn",
  "level": "2",
  "url": "sec-dot-product-rn.html#def-angle-rn",
  "type": "Definition",
  "number": "10.14",
  "title": "Angle.",
  "body": " Angle   The angle between two nonzero vectors and in is the number in with    "
},
{
  "id": "eg-angle-r4",
  "level": "2",
  "url": "sec-dot-product-rn.html#eg-angle-r4",
  "type": "Example",
  "number": "10.15",
  "title": "An Angle in <span class=\"process-math\">\\(\\R^4\\)<\/span>.",
  "body": " An Angle in   Find the angle between and .    We have , , and , so    "
},
{
  "id": "thm-orthogonal-to-span",
  "level": "2",
  "url": "sec-dot-product-rn.html#thm-orthogonal-to-span",
  "type": "Theorem",
  "number": "10.16",
  "title": "Orthogonal to a Spanning Set.",
  "body": " Orthogonal to a Spanning Set      The zero vector is orthogonal to every vector in , and it is the only vector orthogonal to itself.    If is orthogonal to each of , then is orthogonal to every vector in .       (a) for every , and forces by positivity. (b) By linearity, .   "
},
{
  "id": "eg-row-times-column",
  "level": "2",
  "url": "sec-dot-product-rn.html#eg-row-times-column",
  "type": "Example",
  "number": "10.17",
  "title": "A Row Times a Column Is a Number.",
  "body": " A Row Times a Column Is a Number   For the vectors and of , compute the matrix product and compare it with .    The transpose is a matrix and is a matrix, so their product is a matrix. Its only entry is the first (and only) row of times the first (and only) column of : The sum inside the brackets is the sum that computed in . So the two vectors give a single number, , and says no more than this. The order matters: , a column times a row, is a matrix and not a number.   "
},
{
  "id": "thm-transpose-computes-dots",
  "level": "2",
  "url": "sec-dot-product-rn.html#thm-transpose-computes-dots",
  "type": "Theorem",
  "number": "10.18",
  "title": "What <span class=\"process-math\">\\(A^T\\)<\/span> Computes.",
  "body": " What Computes   Let be an matrix with columns in , and let be a vector in . Then In words: the entries of are the dot products of with the columns of .    The rows of are . The th entry of is the th row of times , namely by .   "
},
{
  "id": "eg-transpose-dot-products",
  "level": "2",
  "url": "sec-dot-product-rn.html#eg-transpose-dot-products",
  "type": "Example",
  "number": "10.19",
  "title": "Reading <span class=\"process-math\">\\(A^T\\vec{y}\\)<\/span> as Dot Products.",
  "body": " Reading as Dot Products   Let and . Compute , and check that its entries are the dot products of with the columns of .     and indeed is the dot product of with the first column of , while is its dot product with the second.   "
},
{
  "id": "rem-why-transpose",
  "level": "2",
  "url": "sec-dot-product-rn.html#rem-why-transpose",
  "type": "Remark",
  "number": "10.20",
  "title": "Why <span class=\"process-math\">\\(A^T\\)<\/span> Appears Everywhere.",
  "body": " Why Appears Everywhere   is the reason appears everywhere in the sections that follow. Whenever we want to say is perpendicular to all the columns of , we will be able to write the single equation instead.  "
},
{
  "id": "exer-orthogonal-pythagoras-r5",
  "level": "2",
  "url": "sec-dot-product-rn.html#exer-orthogonal-pythagoras-r5",
  "type": "Exercise",
  "number": "10.1.4.1",
  "title": "",
  "body": "  Let and . Show that and are orthogonal, and verify the Pythagorean theorem for them.     . Also , , and has squared length .   "
},
{
  "id": "exer-unit-vector-r4",
  "level": "2",
  "url": "sec-dot-product-rn.html#exer-unit-vector-r4",
  "type": "Exercise",
  "number": "10.1.4.2",
  "title": "",
  "body": "  Find the unit vector in the direction of .     , so .   "
},
{
  "id": "exer-parallelogram-law",
  "level": "2",
  "url": "sec-dot-product-rn.html#exer-parallelogram-law",
  "type": "Exercise",
  "number": "10.1.4.3",
  "title": "",
  "body": "  Prove the parallelogram law : for all in .    Add the two versions of . The terms cancel.   "
},
{
  "id": "sec-orthogonal-complements",
  "level": "1",
  "url": "sec-orthogonal-complements.html",
  "type": "Section",
  "number": "10.2",
  "title": "Orthogonal Complements and the Matrix Transpose",
  "body": " Orthogonal Complements and the Matrix Transpose   A subspace of has a natural partner: the set of all vectors perpendicular to it. This section defines that partner, shows that it is a subspace, and identifies it concretely when is a column space the perpendicular vectors are precisely the null space of the transpose. The dimensions of a subspace and its complement add up to the dimension of the ambient space, a fact that rests on the rank nullity relation of .     The Orthogonal Complement of a Subspace   Orthogonal Complement   Let be a subspace of . The orthogonal complement of is the set The symbol is read perp.      Basic Properties of   Let be a subspace of .      is a subspace of .    If , then belongs to exactly when for .     .       (a) The zero vector is in , because it is orthogonal to every vector: for every in , by part (a) of . If and are in and is a scalar, then for every in linearity gives and , so is closed under addition and scalar multiplication: it is a subspace ( ).  (b) This is part (b) of .  (c) A vector in both and is orthogonal to itself, so by part (a) of .     Finitely Many Conditions  Part (b) is what makes orthogonal complements computable: infinitely many conditions (one for each in ) collapse to finitely many (one for each spanning vector).    Lines and Planes in   Let be the line through the origin in spanned by a nonzero vector . Describe . Then describe the orthogonal complement of .    By part (b) of , is the set of all with , that is, This is the plane through the origin with normal vector . Conversely, the vectors perpendicular to that whole plane are the multiples of , so the complement of the plane is the line again ( ).     A plane through the origin in and its orthogonal complement, the normal line . Each is the complement of the other. In the web version the picture can be rotated.    A flat, nearly level patch of a plane W through the origin in three-dimensional space, drawn with a grid, and a wine line through the origin that passes straight through the patch from below to above, the line W perp. A dot marks the origin, the zero vector. A small square at the origin, with one side along the line and one side along a direction inside the plane, marks the right angle between the line and the plane.      At the two extremes, the complement of the whole space is the zero subspace, and the complement of the zero subspace is the whole space:  Build the two proofs. In each Parsons exercise, arrange the valid blocks into a proof of the statement, leaving one incorrect block unused. Drag the blocks, or Tab into a puzzle and follow its keyboard instructions. Use the arrow keys and Space or Enter to select, move, and drop blocks. Select Check for feedback or Reset to start again.   The Two Extremes   The Complement of   Prove that : the only vector orthogonal to every vector of is the zero vector.     Let be a vector in . Then for every in .    In particular this holds for , so .    By positivity, . So contains no vector other than .    Conversely, for every in .    So is in , and hence .    In particular this holds for , so , and this forces .     A vector that is orthogonal to everything is, in particular, orthogonal to itself. The equation holds for every , so it cannot single out the zero vector.     The Complement of   Prove that : every vector of is orthogonal to every vector of the zero subspace.     Let be any vector in .    The only vector in the subspace is , and .    So is orthogonal to every vector of , which means that is in .    Since was arbitrary, every vector of is in . Hence .    Since only when , the vector must be .     To show that a set is all of , start from an arbitrary vector and show that it satisfies the condition. Here the condition has to be checked against one vector only.        The Transpose and the Dot Product   Moving a Matrix Across a Dot Product   Let be an matrix. For every in and every in ,     Write both sides as matrix products using and the rule of :     Notice that the two dot products in live in different spaces: the one on the left is in and the one on the right is in . The theorem says that a matrix may be moved from one side of a dot product to the other, at the price of a transpose.   Checking the Identity   Let , , and . Compute both sides of the identity .    For the left side, multiply by first and take the dot product in : For the right side, multiply by first and take the dot product in :     For a symmetric matrix, ( ), the identity reads : a symmetric matrix may be moved across a dot product freely.   A later section of this chapter turns this remark into a theorem about eigenvectors.     The Orthogonal Complement of a Column Space  Every subspace of is the column space of some matrix: put a spanning set ( ) into the columns. The next theorem computes every orthogonal complement.     For every matrix , That is, a vector in is orthogonal to every vector of the form exactly when .    The columns of span . By part (b) of , is in exactly when for every . By those dot products are the entries of , so the condition is .     A Recipe for  To find a basis for when : write the vectors as the rows of a matrix (this matrix is , where has the as columns), and find a basis for its null space by row reduction, as in .    The Complement of a Plane in   Find for .    Put the spanning vectors in rows and solve the homogeneous system: With free, . So is the line spanned by , which is a normal vector to the plane ( ). Check: and .     The plane of with its two spanning vectors, and its orthogonal complement, the line . The normal vector on the line is perpendicular to both spanning vectors. In the web version the picture can be rotated.    The three coordinate axes and a tilted patch of the plane W through the origin, drawn with a grid. Two arrows from the origin lie in the plane: a mustard arrow to the point 1, 1, 0 and a dark arrow to the point 0, 1, 1. A wine line through the origin passes through the plane, the line W perp, and a wine arrow along it ends at the point 1, negative 1, 1. Two small squares at the origin mark the right angles between the wine arrow and each of the two arrows in the plane.       A Two-Dimensional Subspace of   Find a basis for when     The matrix with these vectors as rows is already in reduced row-echelon form: With and free, so these two vectors form a basis for . Here and are both planes in , meeting only at the origin. Nothing like this can happen in .     True or False? The Companion Statement    describes the vectors orthogonal to the columns of a matrix. The rows have a statement of their own. Let be an matrix. Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.      .    True. Apply to the matrix in place of . Its column space is , and its transpose is , so the theorem reads .      A vector in solves exactly when is orthogonal to every row of .    True. This is the first statement in words. The rows of , written as columns, are the columns of , so they span . A vector is orthogonal to all of them exactly when it is in . You can also see it directly: each entry of is the dot product of a row of with .      Replacing by in the equation produces the equation .    False. Replacing by produces the first statement, , with the complement on the column space. The matching statement is also true, but it does not come from a replacement. It asks for the complement of , and to get that from the first statement we must take the complement of both sides. That needs one more idea: the complement of the complement of a subspace is the subspace itself. We prove it as .        Dimension of the Orthogonal Complement  In the complement of a line is a plane and the complement of a plane is a line ( ): the dimensions add to . In they add to . This is a general fact, and its proof starts with a property of the transpose that is far from obvious.   A Matrix and Its Transpose Have the Same Rank   For every matrix , .     Build the proof. In the Parsons exercise, arrange the valid blocks into a proof of , leaving one incorrect block unused. Remember that the rows of , written as columns, are the columns of , so the subspace they span is . Drag the blocks, or Tab into the puzzle and follow its keyboard instructions. Use the arrow keys and Space or Enter to select, move, and drop blocks. Select Check for feedback or Reset to start again.   Reconstruct the Proof   Rank of and Rank of   Let be an matrix. Prove that by comparing the rows of with the rows of its reduced row-echelon form.     Let be the reduced row-echelon form of , and let be the number of pivots, so that .    Each row of is a linear combination of rows of . Since row operations are reversible, each row of is a linear combination of rows of .    So the rows of and the rows of span the same subspace of . That subspace is , whose dimension is .    Now has exactly nonzero rows. They are linearly independent, because each has a leading in a column where all the other rows have .    So the nonzero rows of are a basis for , and .    Row operations do not change the column space, so , and the columns of span .     Row operations replace rows by combinations of rows, so they keep the span of the rows. They do change the column space. Count the nonzero rows of only after you know which subspace they span.      Following the Proof for a Matrix   Let . Go through the proof of one statement at a time for this matrix, and so show that .    Write for the rows of and for the rows of its reduced row-echelon form .      The matrix and the number . Subtract times row 1 from row 2 and times row 1 from row 3, then subtract the new row 2 from rows 1 and 3: There are two pivots, in columns 1 and 3, so and .     Rows of from rows of , and back. Keeping track of the row operations in step 1 gives Undoing the operations gives the rows of back: For instance .     The same span, and it is . By step 2, every combination of is a combination of , and the other way around, so the two sets of rows span the same subspace of . The rows of , written as columns, are the columns of so this subspace is , and its dimension is .     The nonzero rows of are independent. There are of them, and . A combination equals . Its first entry is , because column 1 holds the leading of and a of . Its third entry is , for the same reason in column 3. So the combination is zero only when .     Conclusion. The rows and span by step 3 and are independent by step 4, so they are a basis for it. Hence .     As a check, row reducing directly also gives two pivots. Notice that and are two different planes in : the theorem says that they have the same dimension, not that they are the same subspace.     Dimension of the Orthogonal Complement   If is a subspace of , then     Let , and let be the matrix whose columns are a basis for , so that and . By , . The matrix has columns and, by , rank . , applied to , gives .     Predicting the Dimension of a Complement   Let be the subspace of spanned by Use to predict . Then find a basis for and compare.    The theorem needs , not the number of spanning vectors. Put the three vectors in rows and row reduce: There are two pivots, because . So , and the theorem predicts .  Now compute. By , is the null space of the matrix just reduced. The reduced form gives and , with free, so a basis for is That is three vectors, as predicted: .     The Complement of the Complement   For every subspace of , .    Every vector in is orthogonal to every vector in , so . Applying twice, . Call this common dimension . A basis of is a set of linearly independent vectors inside the -dimensional subspace . If they failed to span it, adjoining a vector outside their span would produce linearly independent vectors in a space spanned by vectors. That is impossible by : a spanning set has at least as many vectors as a linearly independent set. So they span it, and .       For every matrix , .     , applied to in place of , gives . Take the orthogonal complement of both sides and apply to .     Counting Dimensions   Let . Find the dimensions of and of its orthogonal complement in , and the dimensions of and of its orthogonal complement in .    Row reduction gives so . Then is a plane in , and predicts that is a line. Solving confirms it: is spanned by .  In , the same matrix gives and , and these two planes are orthogonal complements of each other by .     A Subspace and Its Complement Fill the Space   says that a subspace and its complement determine each other. Together they fill out the whole space in a precise sense: the next section will show that every vector in splits in exactly one way as       Practice: Orthogonal Complements    Find for in .    Solve , : with , and . So .      Find a basis for when in , and check .    The system reduces to , , so a basis is , . Dimensions: .      Let be a symmetric matrix. Show that every vector in is orthogonal to every vector in .    By , .     "
},
{
  "id": "def-orthogonal-complement",
  "level": "2",
  "url": "sec-orthogonal-complements.html#def-orthogonal-complement",
  "type": "Definition",
  "number": "10.21",
  "title": "Orthogonal Complement.",
  "body": " Orthogonal Complement   Let be a subspace of . The orthogonal complement of is the set The symbol is read perp.    "
},
{
  "id": "thm-complement-properties",
  "level": "2",
  "url": "sec-orthogonal-complements.html#thm-complement-properties",
  "type": "Theorem",
  "number": "10.22",
  "title": "Basic Properties of <span class=\"process-math\">\\(W^{\\perp}\\)<\/span>.",
  "body": " Basic Properties of   Let be a subspace of .      is a subspace of .    If , then belongs to exactly when for .     .       (a) The zero vector is in , because it is orthogonal to every vector: for every in , by part (a) of . If and are in and is a scalar, then for every in linearity gives and , so is closed under addition and scalar multiplication: it is a subspace ( ).  (b) This is part (b) of .  (c) A vector in both and is orthogonal to itself, so by part (a) of .   "
},
{
  "id": "rem-complement-computable",
  "level": "2",
  "url": "sec-orthogonal-complements.html#rem-complement-computable",
  "type": "Remark",
  "number": "10.23",
  "title": "Finitely Many Conditions.",
  "body": " Finitely Many Conditions  Part (b) is what makes orthogonal complements computable: infinitely many conditions (one for each in ) collapse to finitely many (one for each spanning vector).  "
},
{
  "id": "eg-lines-planes-r3",
  "level": "2",
  "url": "sec-orthogonal-complements.html#eg-lines-planes-r3",
  "type": "Example",
  "number": "10.24",
  "title": "Lines and Planes in <span class=\"process-math\">\\(\\R^3\\)<\/span>.",
  "body": " Lines and Planes in   Let be the line through the origin in spanned by a nonzero vector . Describe . Then describe the orthogonal complement of .    By part (b) of , is the set of all with , that is, This is the plane through the origin with normal vector . Conversely, the vectors perpendicular to that whole plane are the multiples of , so the complement of the plane is the line again ( ).   "
},
{
  "id": "fig-plane-normal-line",
  "level": "2",
  "url": "sec-orthogonal-complements.html#fig-plane-normal-line",
  "type": "Figure",
  "number": "10.25",
  "title": "",
  "body": " A plane through the origin in and its orthogonal complement, the normal line . Each is the complement of the other. In the web version the picture can be rotated.    A flat, nearly level patch of a plane W through the origin in three-dimensional space, drawn with a grid, and a wine line through the origin that passes straight through the patch from below to above, the line W perp. A dot marks the origin, the zero vector. A small square at the origin, with one side along the line and one side along a direction inside the plane, marks the right angle between the line and the plane.     "
},
{
  "id": "ex-complement-of-everything-parsons",
  "level": "2",
  "url": "sec-orthogonal-complements.html#ex-complement-of-everything-parsons",
  "type": "Checkpoint",
  "number": "10.26",
  "title": "The Complement of <span class=\"process-math\">\\(\\R^m\\)<\/span>.",
  "body": " The Complement of   Prove that : the only vector orthogonal to every vector of is the zero vector.     Let be a vector in . Then for every in .    In particular this holds for , so .    By positivity, . So contains no vector other than .    Conversely, for every in .    So is in , and hence .    In particular this holds for , so , and this forces .     A vector that is orthogonal to everything is, in particular, orthogonal to itself. The equation holds for every , so it cannot single out the zero vector.   "
},
{
  "id": "ex-complement-of-zero-parsons",
  "level": "2",
  "url": "sec-orthogonal-complements.html#ex-complement-of-zero-parsons",
  "type": "Checkpoint",
  "number": "10.27",
  "title": "The Complement of <span class=\"process-math\">\\(\\{ \\vec{0} \\}\\)<\/span>.",
  "body": " The Complement of   Prove that : every vector of is orthogonal to every vector of the zero subspace.     Let be any vector in .    The only vector in the subspace is , and .    So is orthogonal to every vector of , which means that is in .    Since was arbitrary, every vector of is in . Hence .    Since only when , the vector must be .     To show that a set is all of , start from an arbitrary vector and show that it satisfies the condition. Here the condition has to be checked against one vector only.   "
},
{
  "id": "thm-move-matrix-across",
  "level": "2",
  "url": "sec-orthogonal-complements.html#thm-move-matrix-across",
  "type": "Theorem",
  "number": "10.28",
  "title": "Moving a Matrix Across a Dot Product.",
  "body": " Moving a Matrix Across a Dot Product   Let be an matrix. For every in and every in ,     Write both sides as matrix products using and the rule of :    "
},
{
  "id": "eg-checking-identity",
  "level": "2",
  "url": "sec-orthogonal-complements.html#eg-checking-identity",
  "type": "Example",
  "number": "10.29",
  "title": "Checking the Identity.",
  "body": " Checking the Identity   Let , , and . Compute both sides of the identity .    For the left side, multiply by first and take the dot product in : For the right side, multiply by first and take the dot product in :    "
},
{
  "id": "thm-col-perp-nul-transpose",
  "level": "2",
  "url": "sec-orthogonal-complements.html#thm-col-perp-nul-transpose",
  "type": "Theorem",
  "number": "10.30",
  "title": "<span class=\"process-math\">\\((\\operatorname{Col} A)^{\\perp} = \\operatorname{Nul} A^T\\)<\/span>.",
  "body": "   For every matrix , That is, a vector in is orthogonal to every vector of the form exactly when .    The columns of span . By part (b) of , is in exactly when for every . By those dot products are the entries of , so the condition is .   "
},
{
  "id": "rem-recipe-complement",
  "level": "2",
  "url": "sec-orthogonal-complements.html#rem-recipe-complement",
  "type": "Remark",
  "number": "10.31",
  "title": "A Recipe for <span class=\"process-math\">\\(W^{\\perp}\\)<\/span>.",
  "body": " A Recipe for  To find a basis for when : write the vectors as the rows of a matrix (this matrix is , where has the as columns), and find a basis for its null space by row reduction, as in .  "
},
{
  "id": "eg-complement-plane-r3",
  "level": "2",
  "url": "sec-orthogonal-complements.html#eg-complement-plane-r3",
  "type": "Example",
  "number": "10.32",
  "title": "The Complement of a Plane in <span class=\"process-math\">\\(\\R^3\\)<\/span>.",
  "body": " The Complement of a Plane in   Find for .    Put the spanning vectors in rows and solve the homogeneous system: With free, . So is the line spanned by , which is a normal vector to the plane ( ). Check: and .   "
},
{
  "id": "fig-complement-plane-r3",
  "level": "2",
  "url": "sec-orthogonal-complements.html#fig-complement-plane-r3",
  "type": "Figure",
  "number": "10.33",
  "title": "",
  "body": " The plane of with its two spanning vectors, and its orthogonal complement, the line . The normal vector on the line is perpendicular to both spanning vectors. In the web version the picture can be rotated.    The three coordinate axes and a tilted patch of the plane W through the origin, drawn with a grid. Two arrows from the origin lie in the plane: a mustard arrow to the point 1, 1, 0 and a dark arrow to the point 0, 1, 1. A wine line through the origin passes through the plane, the line W perp, and a wine arrow along it ends at the point 1, negative 1, 1. Two small squares at the origin mark the right angles between the wine arrow and each of the two arrows in the plane.     "
},
{
  "id": "eg-complement-r4",
  "level": "2",
  "url": "sec-orthogonal-complements.html#eg-complement-r4",
  "type": "Example",
  "number": "10.34",
  "title": "A Two-Dimensional Subspace of <span class=\"process-math\">\\(\\R^4\\)<\/span>.",
  "body": " A Two-Dimensional Subspace of   Find a basis for when     The matrix with these vectors as rows is already in reduced row-echelon form: With and free, so these two vectors form a basis for . Here and are both planes in , meeting only at the origin. Nothing like this can happen in .   "
},
{
  "id": "eg-companion-true-false",
  "level": "2",
  "url": "sec-orthogonal-complements.html#eg-companion-true-false",
  "type": "Example",
  "number": "10.35",
  "title": "True or False? The Companion Statement.",
  "body": " True or False? The Companion Statement    describes the vectors orthogonal to the columns of a matrix. The rows have a statement of their own. Let be an matrix. Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.      .    True. Apply to the matrix in place of . Its column space is , and its transpose is , so the theorem reads .      A vector in solves exactly when is orthogonal to every row of .    True. This is the first statement in words. The rows of , written as columns, are the columns of , so they span . A vector is orthogonal to all of them exactly when it is in . You can also see it directly: each entry of is the dot product of a row of with .      Replacing by in the equation produces the equation .    False. Replacing by produces the first statement, , with the complement on the column space. The matching statement is also true, but it does not come from a replacement. It asks for the complement of , and to get that from the first statement we must take the complement of both sides. That needs one more idea: the complement of the complement of a subspace is the subspace itself. We prove it as .    "
},
{
  "id": "thm-rank-transpose",
  "level": "2",
  "url": "sec-orthogonal-complements.html#thm-rank-transpose",
  "type": "Theorem",
  "number": "10.36",
  "title": "A Matrix and Its Transpose Have the Same Rank.",
  "body": " A Matrix and Its Transpose Have the Same Rank   For every matrix , .   "
},
{
  "id": "ex-rank-transpose-parsons",
  "level": "2",
  "url": "sec-orthogonal-complements.html#ex-rank-transpose-parsons",
  "type": "Checkpoint",
  "number": "10.37",
  "title": "Rank of <span class=\"process-math\">\\(A\\)<\/span> and Rank of <span class=\"process-math\">\\(A^T\\)<\/span>.",
  "body": " Rank of and Rank of   Let be an matrix. Prove that by comparing the rows of with the rows of its reduced row-echelon form.     Let be the reduced row-echelon form of , and let be the number of pivots, so that .    Each row of is a linear combination of rows of . Since row operations are reversible, each row of is a linear combination of rows of .    So the rows of and the rows of span the same subspace of . That subspace is , whose dimension is .    Now has exactly nonzero rows. They are linearly independent, because each has a leading in a column where all the other rows have .    So the nonzero rows of are a basis for , and .    Row operations do not change the column space, so , and the columns of span .     Row operations replace rows by combinations of rows, so they keep the span of the rows. They do change the column space. Count the nonzero rows of only after you know which subspace they span.   "
},
{
  "id": "eg-rank-proof-3x3",
  "level": "2",
  "url": "sec-orthogonal-complements.html#eg-rank-proof-3x3",
  "type": "Example",
  "number": "10.38",
  "title": "Following the Proof for a <span class=\"process-math\">\\(3 \\times 3\\)<\/span> Matrix.",
  "body": " Following the Proof for a Matrix   Let . Go through the proof of one statement at a time for this matrix, and so show that .    Write for the rows of and for the rows of its reduced row-echelon form .      The matrix and the number . Subtract times row 1 from row 2 and times row 1 from row 3, then subtract the new row 2 from rows 1 and 3: There are two pivots, in columns 1 and 3, so and .     Rows of from rows of , and back. Keeping track of the row operations in step 1 gives Undoing the operations gives the rows of back: For instance .     The same span, and it is . By step 2, every combination of is a combination of , and the other way around, so the two sets of rows span the same subspace of . The rows of , written as columns, are the columns of so this subspace is , and its dimension is .     The nonzero rows of are independent. There are of them, and . A combination equals . Its first entry is , because column 1 holds the leading of and a of . Its third entry is , for the same reason in column 3. So the combination is zero only when .     Conclusion. The rows and span by step 3 and are independent by step 4, so they are a basis for it. Hence .     As a check, row reducing directly also gives two pivots. Notice that and are two different planes in : the theorem says that they have the same dimension, not that they are the same subspace.   "
},
{
  "id": "thm-dim-complement",
  "level": "2",
  "url": "sec-orthogonal-complements.html#thm-dim-complement",
  "type": "Theorem",
  "number": "10.39",
  "title": "Dimension of the Orthogonal Complement.",
  "body": " Dimension of the Orthogonal Complement   If is a subspace of , then     Let , and let be the matrix whose columns are a basis for , so that and . By , . The matrix has columns and, by , rank . , applied to , gives .   "
},
{
  "id": "eg-dimension-count-r5",
  "level": "2",
  "url": "sec-orthogonal-complements.html#eg-dimension-count-r5",
  "type": "Example",
  "number": "10.40",
  "title": "Predicting the Dimension of a Complement.",
  "body": " Predicting the Dimension of a Complement   Let be the subspace of spanned by Use to predict . Then find a basis for and compare.    The theorem needs , not the number of spanning vectors. Put the three vectors in rows and row reduce: There are two pivots, because . So , and the theorem predicts .  Now compute. By , is the null space of the matrix just reduced. The reduced form gives and , with free, so a basis for is That is three vectors, as predicted: .   "
},
{
  "id": "cor-double-complement",
  "level": "2",
  "url": "sec-orthogonal-complements.html#cor-double-complement",
  "type": "Corollary",
  "number": "10.41",
  "title": "The Complement of the Complement.",
  "body": " The Complement of the Complement   For every subspace of , .    Every vector in is orthogonal to every vector in , so . Applying twice, . Call this common dimension . A basis of is a set of linearly independent vectors inside the -dimensional subspace . If they failed to span it, adjoining a vector outside their span would produce linearly independent vectors in a space spanned by vectors. That is impossible by : a spanning set has at least as many vectors as a linearly independent set. So they span it, and .   "
},
{
  "id": "cor-nul-perp",
  "level": "2",
  "url": "sec-orthogonal-complements.html#cor-nul-perp",
  "type": "Corollary",
  "number": "10.42",
  "title": "<span class=\"process-math\">\\((\\operatorname{Nul} A)^{\\perp} = \\operatorname{Col} A^T\\)<\/span>.",
  "body": "   For every matrix , .     , applied to in place of , gives . Take the orthogonal complement of both sides and apply to .   "
},
{
  "id": "eg-counting-dimensions",
  "level": "2",
  "url": "sec-orthogonal-complements.html#eg-counting-dimensions",
  "type": "Example",
  "number": "10.43",
  "title": "Counting Dimensions.",
  "body": " Counting Dimensions   Let . Find the dimensions of and of its orthogonal complement in , and the dimensions of and of its orthogonal complement in .    Row reduction gives so . Then is a plane in , and predicts that is a line. Solving confirms it: is spanned by .  In , the same matrix gives and , and these two planes are orthogonal complements of each other by .   "
},
{
  "id": "rem-complement-fills-space",
  "level": "2",
  "url": "sec-orthogonal-complements.html#rem-complement-fills-space",
  "type": "Remark",
  "number": "10.44",
  "title": "A Subspace and Its Complement Fill the Space.",
  "body": " A Subspace and Its Complement Fill the Space   says that a subspace and its complement determine each other. Together they fill out the whole space in a precise sense: the next section will show that every vector in splits in exactly one way as   "
},
{
  "id": "exer-complement-plane-r3",
  "level": "2",
  "url": "sec-orthogonal-complements.html#exer-complement-plane-r3",
  "type": "Exercise",
  "number": "10.2.5.1",
  "title": "",
  "body": "  Find for in .    Solve , : with , and . So .   "
},
{
  "id": "exer-complement-basis-r4",
  "level": "2",
  "url": "sec-orthogonal-complements.html#exer-complement-basis-r4",
  "type": "Exercise",
  "number": "10.2.5.2",
  "title": "",
  "body": "  Find a basis for when in , and check .    The system reduces to , , so a basis is , . Dimensions: .   "
},
{
  "id": "exer-symmetric-nul-col",
  "level": "2",
  "url": "sec-orthogonal-complements.html#exer-symmetric-nul-col",
  "type": "Exercise",
  "number": "10.2.5.3",
  "title": "",
  "body": "  Let be a symmetric matrix. Show that every vector in is orthogonal to every vector in .    By , .   "
},
{
  "id": "sec-orthogonal-bases-projections",
  "level": "1",
  "url": "sec-orthogonal-bases-projections.html",
  "type": "Section",
  "number": "10.3",
  "title": "Orthogonal Bases and Projections",
  "body": " Orthogonal Bases and Projections   A basis whose vectors are mutually perpendicular is the best basis one can hope for: coordinates are read off with dot products instead of row reduction, and the closest point of a subspace to a given vector can easily be computed. This section develops orthogonal and orthonormal sets, the projection formula, the projection matrix , and the square matrices with that preserve all lengths and angles.     Orthogonal and Orthonormal Sets   Orthogonal and Orthonormal Sets   A set of vectors in is an orthogonal set if every is nonzero and whenever . It is an orthonormal set if, in addition, every is a unit vector. An orthogonal basis ( orthonormal basis ) of a subspace is a basis that is an orthogonal (orthonormal) set.    The standard basis of is orthonormal. Dividing each vector of an orthogonal set by its length produces an orthonormal set.   Three Sets in   Let and . Decide whether each set is orthogonal, orthonormal, or neither.                       (a) Orthonormal.  , and both vectors have length . This is the standard basis of ( ).  (b) Orthogonal, but not orthonormal. The vectors are and . Their dot product is , so the set is orthogonal. Each has length , not , so it is not orthonormal ( ).  (c) Orthonormal. These are the two vectors of (b), each divided by its length . Dividing by a positive number does not change the dot product from , and now both lengths are ( ). So has orthonormal bases other than the standard one: this one is the standard basis turned clockwise through .     The three sets of . The dashed circle is the unit circle: a vector has length exactly when its tip is on it.    Orthonormal: perpendicular, and both tips on the unit circle.   The vectors e 1 and e 2 along the axes, perpendicular, ending on the unit circle.              \\vec{e}_1     \\vec{e}_2                  Orthogonal only: perpendicular, but the tips are outside the unit circle.   The vectors e 1 plus e 2 and e 1 minus e 2, perpendicular, ending outside the unit circle.              \\vec{e}_1+\\vec{e}_2     \\vec{e}_1-\\vec{e}_2                  Orthonormal: the vectors of the middle picture, shortened to length .   The same two directions as in the middle picture, now with both vectors ending on the unit circle.              \\dfrac{\\vec{e}_1-\\vec{e}_2}{\\sqrt{2}}     \\dfrac{\\vec{e}_1+\\vec{e}_2}{\\sqrt{2}}                    Orthogonal Sets Are Independent, and Coordinates Are Dot Products   Let be an orthogonal set in .     The set is linearly independent, so it is an orthogonal basis for its span.    If , then so that        Prove (b) first. Take the dot product of both sides of with . Every term on the right vanishes except the th, leaving , and because . For (a), apply (b) with : every is .    For an orthonormal set the denominators are all , and the formula of part (b) reads    Coordinates Without Row Reduction   The vectors satisfy , so they form an orthogonal basis of . Write in terms of them.    With an arbitrary basis we would row reduce . Here three dot products suffice. Since , , and , Check:        Matrices with Orthonormal Columns   Orthonormal Columns   Let be an matrix. The columns of form an orthonormal set exactly when . In that case, for all and in ,      Build the proof. In the Parsons exercise, arrange the valid blocks into a proof of , leaving one incorrect block unused. The proof uses two earlier results: (the entries of are the dot products of with the columns of ) and (a matrix moves across a dot product as its transpose). Drag the blocks, or Tab into the puzzle and follow its keyboard instructions. Use the arrow keys and Space or Enter to select, move, and drop blocks. Select Check for feedback or Reset to start again.   Reconstruct the Proof   Orthonormal Columns and   Let be an matrix with columns . Prove that the columns are orthonormal exactly when , and that then for all and in .     Column of is .    The entries of are the dot products of with the columns of , so the entry of is .    So says exactly that is when and otherwise.    That is the statement that every column is a unit vector and that different columns are orthogonal: the columns form an orthonormal set.    Now suppose . Moving across the dot product gives .    Since , this is .    Moving across the dot product gives , and , so this is .     First find the entries of , then read off what says about the columns. For the dot products, move the on the left across. Nothing in the hypotheses says anything about .      Orthonormal Columns Preserve Lengths   If the columns of the matrix are orthonormal, then for every in ,     Take in : . Lengths are never negative, so .    So multiplication by preserves dot products, and therefore lengths, distances, and angles. It moves vectors from into without distorting anything.   A Rotation Preserves Lengths and Angles   Let . This is the matrix of the counterclockwise rotation , found in , for the angle with and , about .     Show that the columns of are orthonormal.    For and , compute and . Compare the dot product, the two lengths, and the angle before and after.       (a) The columns are and . Then so ( ). The same computation works for every angle, because : the matrix of every rotation has orthonormal columns.  (b) Multiply: The dot product is the same before and after: and . So are the lengths: and . The angle between the two vectors therefore has the same cosine before and after, so it is both times. The rotation turns and through the same angle , and the wedge between them moves without changing shape ( ).     The columns and of the rotation matrix are and turned through the angle . They are still perpendicular, and they still end on the unit circle.           \\vec{e}_1   \\vec{e}_2     \\theta         \\vec{u}_1     \\vec{u}_2                    Multiplication by turns and through the same angle. Each tip moves along a circle about the origin, so the lengths do not change, and the angle between the two vectors is before and after.                    \\vec{x}   \\vec{y}     Q\\vec{x}   Q\\vec{y}                   Construct a Counterexample: but   Consider the claim: If , then . Construct a counterexample satisfying all of these conditions:     Each column of has length .    The two columns of are orthogonal.    At least three of the six entries of are .     Then compute and , and explain why your matrix shows that the claim is false. You can build and check a matrix in .    Many matrices work. The one with the most zeros has two standard basis vectors of as its columns: Here is one with three zeros: For this second matrix and we get , and both vectors have squared length , as says they must.  No matrix can do better. The entries of are the dot products of the rows of , so would say that the three rows are orthonormal vectors in . By they would be linearly independent, and has no three linearly independent vectors ( ). The matrix is not the identity, but it is not junk either: a later subsection shows that it is a projection.     Build and check your matrix. After it satisfies all three conditions, use Show verification to see and for it. Different valid matrices are accepted.     Open the matrix builder on its own. For written work, choose a first column of length , then look for a second column of length that is perpendicular to it; the problem can also be completed without the builder.     Orthogonal Projection onto a Subspace   Projection onto a line. Let be a nonzero vector and any vector in . We look for the multiple of such that what is left over, , is orthogonal to ( ). The condition gives , so In terms of the unit vector this reads , which is exactly the splitting  of a picture along a weight picture in .   Orthogonal projection onto a line. The vector is the multiple of for which what is left over, , is orthogonal to the line.   A vector b, the vector b parallel on a line through the origin, and the perpendicular vector b perp that joins their tips.        \\operatorname{Span}\\{\\vec{w}\\}         \\vec{b}_{\\perp}     \\vec{b}_{\\parallel}     \\vec{w}     \\vec{b}     \\vec{0}                     Projecting onto a Line in   Let and . Find , the part of along the line spanned by , and . Check that is orthogonal to .    Two dot products are needed: and . So , and Check: .  So splits into a vector on the line and a vector perpendicular to the line ( ). The three vectors are the sides of a right triangle, and can be checked on them:      The vectors of : lies on the line spanned by , and is perpendicular to the line. In the web version the picture can be rotated.    The three coordinate axes and a thin olive line through the origin, the span of w. A short mustard arrow w runs from the origin along the line to the point 2, 1, 1, and a longer olive arrow b parallel continues along the line to the point 4, 2, 2. A dark arrow b runs from the origin to the point 2, 3, 5, above the line. A dashed wine arrow b perp runs from the tip of b parallel to the tip of b. A small square at the tip of b parallel marks the right angle between the line and b perp.       Projection onto a subspace. The same idea works for any subspace that has an orthogonal basis: project onto each basis vector and add ( ). (The next section will show that every subspace has an orthogonal basis.)   Orthogonal projection onto a plane . As for a line, lies in the subspace and is orthogonal to it. In the web version the picture can be rotated.    A patch of a plane W through the origin, drawn with a grid. An olive arrow b parallel runs from the origin inside the plane. A dark arrow b runs from the origin to a point above the plane. A dashed wine arrow b perp rises from the tip of b parallel straight up to the tip of b. A small square at the tip of b parallel marks the right angle between the plane and b perp.       Orthogonal Projection   Let be a subspace of with orthogonal basis , let be a vector in , and put       is in , and is in .     is the only vector with the two properties in (a): if is in and is in , then .     is the vector in closest to : for every in other than , .       (a) is a linear combination of the , so it is in . For each , orthogonality of the basis kills every term of except the th: So is orthogonal to every vector of a spanning set of . By part (b) of , that is enough to put it in : it is orthogonal to all of .  (b) Suppose is in and is in . Then is in , because both vectors on the right are and is a subspace. It is also in , because and are. By part (c) of , . So , that is, .  (c) For in , write . The first piece is in and the second is in , so they are orthogonal, and gives whenever , because then .     Orthogonal Projection   The vector of is called the orthogonal projection of onto . It is also written .    Part (b) of the theorem is what makes this a sound definition: is pinned down by the subspace alone, so a different orthogonal basis of produces the same vector. Compare the formula for with the coordinate formula of . It is the same expression, now applied to a vector that need not lie in . If happens to be in , then .   Projecting onto a Plane   Let be the plane in with orthogonal basis , from , and let . Find and .    We have and , with and , so Check: and ( ).  Note that , a multiple of the third vector of , as it must be: is orthogonal to and , and is a line by , so spans .     The plane of with its orthogonal basis . The projection lies in the plane, and is perpendicular to it. In the web version the picture can be rotated.    The three coordinate axes and a tilted patch of the plane W through the origin, drawn with a grid. Two mustard arrows from the origin lie in the plane: w 1 to the point 1, 1, 0 and w 2 to the point 1, negative 1, 2. An olive arrow b parallel runs from the origin inside the plane to the point seven thirds, two thirds, five thirds. A dark arrow b runs from the origin to the point 1, 2, 3, off the plane. A dashed wine arrow b perp runs from the tip of b parallel to the tip of b. A small square at the tip of b parallel marks the right angle between the plane and b perp.         The Projection Matrix  The projection formula is linear in , so orthogonal projection onto is a linear transformation of . With an orthonormal basis its matrix is easy to write down.   The Projection Matrix   Let be an orthonormal basis of a subspace of , and let . Then for every in , The matrix satisfies and , and     By the entries of are . Multiplying by forms the linear combination of the columns of with those weights: The last step is the formula of , in which every denominator is .  Next, , because by , and .  Every lies in , and every in equals , so . Finally, means , that is, is in ; and conversely, if is in then every is , so . So .    The equation says that projecting twice is the same as projecting once: a vector already in does not move. The theorem also explains the matrix of . It is the matrix of the orthogonal projection of onto the plane . Its column space is that plane, not all of , so it cannot be .   The Projection Matrix of a Plane   Let be the plane of , with orthogonal basis , . Find the matrix of the orthogonal projection onto , and use it to project .     needs an orthonormal basis, so first divide each basis vector by its length: With , the proof of the theorem shows that for every , so . Each term is a column times a row, a matrix: The square roots have disappeared, and is symmetric, as the theorem says it must be. Then in agreement with .     The Projections of Chapter 3  The projections of are the simplest instances. Projection into the -axis of is orthogonal projection onto , and with the formula gives the matrix found in .  The projection onto the line in is an orthogonal projection only for , the case in which the direction it collapses is perpendicular to the line. Then gives again the matrix found there. For every other the matrix of that example satisfies but is not symmetric: applying it twice changes nothing, but it is not an orthogonal projection.      The Orthogonal Decomposition   Orthogonal Decomposition   Let be a subspace of . Every vector in can be written in exactly one way as with in and in . Here is the orthogonal projection of onto , and is the orthogonal projection of onto . Moreover and the distance from to , meaning the smallest value of for in , is .    The subspace has an orthogonal basis (the next section shows that every subspace has one), so applies to it. Existence and uniqueness are parts (a) and (b) of that theorem: by (a), is in and is in , and by (b) no other vector of can take the place of .  For the second claim, is in , and is in ( ). So by part (b), applied to the subspace , is the projection of onto .  The Pythagorean relation holds because and are orthogonal ( ), and the distance statement is part (c).     True or False? The Decomposition in Matrix Form   Let be the projection matrix onto a subspace of , so that for every in ( ). The decomposition can then be written with matrices. Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     For every in , .    True. .       is the projection matrix onto .    True. By , is the orthogonal projection of onto , and for every . So multiplying by projects onto , and the decomposition is the matrix identity applied to .      If is a nonzero vector in , then .    False. If is in , then , because the projection of a vector of is the vector itself. So : a vector of has no part in . The vectors with are the vectors of .       is the zero matrix.    True. , because . In words: is in , and the projection onto of a vector of is .      Distance from a Point to a Plane   Find the distance from to the plane of , and check the Pythagorean relation of .    In we found The distance from to is the length of :   The Pythagorean relation checks: , , , and  shows the right triangle. Its longest side is itself: the origin is also a point of , and its distance from is , more than the distance measured along the perpendicular.     The distance from to the plane of is measured along the perpendicular: it is . The other two sides of the right triangle have lengths and . In the web version the picture can be rotated.    The three coordinate axes and a tilted patch of the plane W through the origin, drawn with a grid. A dark arrow b runs from the origin to the point 1, 2, 3, off the plane; it is labelled with its length, the square root of 14. An olive arrow b parallel runs from the origin inside the plane; it is labelled with its length, the square root of 26 thirds. A thick wine segment joins the tip of b parallel to the tip of b; it is labelled with its length, 4 over the square root of 3. A small square at the tip of b parallel marks the right angle between the plane and the wine segment.         Orthogonal Matrices   Orthogonal Matrix   An orthogonal matrix is a square matrix whose columns form an orthonormal basis of . Equivalently, is and .    The two descriptions agree. If is and , its columns are orthonormal by , so they are linearly independent by . Linearly independent columns of a square matrix also span ( ), so the columns form an orthonormal basis of .   An Unfortunate Name  The name is traditional and slightly unfortunate: the columns must be ortho normal , not merely orthogonal.    Properties of Orthogonal Matrices   Let be an orthogonal matrix.      is invertible and . Consequently as well, so the rows of are also orthonormal.     preserves dot products, lengths, distances, and angles.     .    The inverse of and the product of with another orthogonal matrix are orthogonal.       (a) exhibits a matrix that multiplies to give the identity, so is invertible by , and multiplying on the right by gives . Then . By , applied to , this says that the columns of , that is, the rows of , are orthonormal.  (b) This is and . Distances and angles are computed from dot products and lengths, so they are preserved too.  (c) Since ( ) and determinants multiply ( ),   (d) The inverse of is , and by (a), so is orthogonal. If and are orthogonal matrices, then so is orthogonal.     A Orthogonal Matrix   Show that is an orthogonal matrix. Find and .    Each column has length , and different columns have dot product : So is orthogonal and . This particular is symmetric, so it is its own inverse.  For the determinant, takes the factor out three times, once for each row. Expanding what is left along the first row, one of the two values that allows.     The Orthogonal Matrices   Describe every orthogonal matrix.    The first column of a orthogonal matrix is a unit vector, so it is for some angle . The second column is a unit vector orthogonal to the first, and there are only two of those: . So every orthogonal matrix is one of   The first is the matrix of the rotation , , with determinant . The second has determinant . It is the matrix of the reflection in the line through the origin that makes the angle with the -axis. Indeed, the matrix found in for the line of slope has first column and second column , by the double-angle formulas. (For the line is the -axis.)  Rotations and reflections are thus exactly the orthogonal matrices.       Practice: Orthogonal Bases and Projections    Using the orthogonal basis of , write as a combination of .     , , , so .      Let and . Find , , and the distance from to .    The spanning vectors are orthogonal. , , and the distance is .      Find the matrix of the orthogonal projection onto the line spanned by , and use it to project .     , and .     "
},
{
  "id": "def-orthogonal-orthonormal-sets",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#def-orthogonal-orthonormal-sets",
  "type": "Definition",
  "number": "10.45",
  "title": "Orthogonal and Orthonormal Sets.",
  "body": " Orthogonal and Orthonormal Sets   A set of vectors in is an orthogonal set if every is nonzero and whenever . It is an orthonormal set if, in addition, every is a unit vector. An orthogonal basis ( orthonormal basis ) of a subspace is a basis that is an orthogonal (orthonormal) set.   "
},
{
  "id": "eg-three-sets-r2",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-three-sets-r2",
  "type": "Example",
  "number": "10.46",
  "title": "Three Sets in <span class=\"process-math\">\\(\\R^2\\)<\/span>.",
  "body": " Three Sets in   Let and . Decide whether each set is orthogonal, orthonormal, or neither.                       (a) Orthonormal.  , and both vectors have length . This is the standard basis of ( ).  (b) Orthogonal, but not orthonormal. The vectors are and . Their dot product is , so the set is orthogonal. Each has length , not , so it is not orthonormal ( ).  (c) Orthonormal. These are the two vectors of (b), each divided by its length . Dividing by a positive number does not change the dot product from , and now both lengths are ( ). So has orthonormal bases other than the standard one: this one is the standard basis turned clockwise through .   "
},
{
  "id": "fig-three-sets-r2",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-three-sets-r2",
  "type": "Figure",
  "number": "10.47",
  "title": "",
  "body": " The three sets of . The dashed circle is the unit circle: a vector has length exactly when its tip is on it.    Orthonormal: perpendicular, and both tips on the unit circle.   The vectors e 1 and e 2 along the axes, perpendicular, ending on the unit circle.              \\vec{e}_1     \\vec{e}_2                  Orthogonal only: perpendicular, but the tips are outside the unit circle.   The vectors e 1 plus e 2 and e 1 minus e 2, perpendicular, ending outside the unit circle.              \\vec{e}_1+\\vec{e}_2     \\vec{e}_1-\\vec{e}_2                  Orthonormal: the vectors of the middle picture, shortened to length .   The same two directions as in the middle picture, now with both vectors ending on the unit circle.              \\dfrac{\\vec{e}_1-\\vec{e}_2}{\\sqrt{2}}     \\dfrac{\\vec{e}_1+\\vec{e}_2}{\\sqrt{2}}                  "
},
{
  "id": "thm-orthogonal-sets-independent",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#thm-orthogonal-sets-independent",
  "type": "Theorem",
  "number": "10.48",
  "title": "Orthogonal Sets Are Independent, and Coordinates Are Dot Products.",
  "body": " Orthogonal Sets Are Independent, and Coordinates Are Dot Products   Let be an orthogonal set in .     The set is linearly independent, so it is an orthogonal basis for its span.    If , then so that        Prove (b) first. Take the dot product of both sides of with . Every term on the right vanishes except the th, leaving , and because . For (a), apply (b) with : every is .   "
},
{
  "id": "eg-coordinates-without-row-reduction",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-coordinates-without-row-reduction",
  "type": "Example",
  "number": "10.49",
  "title": "Coordinates Without Row Reduction.",
  "body": " Coordinates Without Row Reduction   The vectors satisfy , so they form an orthogonal basis of . Write in terms of them.    With an arbitrary basis we would row reduce . Here three dot products suffice. Since , , and , Check:    "
},
{
  "id": "thm-orthonormal-columns",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#thm-orthonormal-columns",
  "type": "Theorem",
  "number": "10.50",
  "title": "Orthonormal Columns.",
  "body": " Orthonormal Columns   Let be an matrix. The columns of form an orthonormal set exactly when . In that case, for all and in ,    "
},
{
  "id": "ex-orthonormal-columns-parsons",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#ex-orthonormal-columns-parsons",
  "type": "Checkpoint",
  "number": "10.51",
  "title": "Orthonormal Columns and <span class=\"process-math\">\\(Q^TQ = I_n\\)<\/span>.",
  "body": " Orthonormal Columns and   Let be an matrix with columns . Prove that the columns are orthonormal exactly when , and that then for all and in .     Column of is .    The entries of are the dot products of with the columns of , so the entry of is .    So says exactly that is when and otherwise.    That is the statement that every column is a unit vector and that different columns are orthogonal: the columns form an orthonormal set.    Now suppose . Moving across the dot product gives .    Since , this is .    Moving across the dot product gives , and , so this is .     First find the entries of , then read off what says about the columns. For the dot products, move the on the left across. Nothing in the hypotheses says anything about .   "
},
{
  "id": "cor-orthonormal-columns-lengths",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#cor-orthonormal-columns-lengths",
  "type": "Corollary",
  "number": "10.52",
  "title": "Orthonormal Columns Preserve Lengths.",
  "body": " Orthonormal Columns Preserve Lengths   If the columns of the matrix are orthonormal, then for every in ,     Take in : . Lengths are never negative, so .   "
},
{
  "id": "eg-rotation-orthonormal-columns",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-rotation-orthonormal-columns",
  "type": "Example",
  "number": "10.53",
  "title": "A Rotation Preserves Lengths and Angles.",
  "body": " A Rotation Preserves Lengths and Angles   Let . This is the matrix of the counterclockwise rotation , found in , for the angle with and , about .     Show that the columns of are orthonormal.    For and , compute and . Compare the dot product, the two lengths, and the angle before and after.       (a) The columns are and . Then so ( ). The same computation works for every angle, because : the matrix of every rotation has orthonormal columns.  (b) Multiply: The dot product is the same before and after: and . So are the lengths: and . The angle between the two vectors therefore has the same cosine before and after, so it is both times. The rotation turns and through the same angle , and the wedge between them moves without changing shape ( ).   "
},
{
  "id": "fig-rotation-columns",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-rotation-columns",
  "type": "Figure",
  "number": "10.54",
  "title": "",
  "body": " The columns and of the rotation matrix are and turned through the angle . They are still perpendicular, and they still end on the unit circle.           \\vec{e}_1   \\vec{e}_2     \\theta         \\vec{u}_1     \\vec{u}_2                  "
},
{
  "id": "fig-rotation-preserves",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-rotation-preserves",
  "type": "Figure",
  "number": "10.55",
  "title": "",
  "body": " Multiplication by turns and through the same angle. Each tip moves along a circle about the origin, so the lengths do not change, and the angle between the two vectors is before and after.                    \\vec{x}   \\vec{y}     Q\\vec{x}   Q\\vec{y}                 "
},
{
  "id": "eg-qtq-not-qqt",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-qtq-not-qqt",
  "type": "Example",
  "number": "10.56",
  "title": "Construct a Counterexample: <span class=\"process-math\">\\(Q^TQ = I\\)<\/span> but <span class=\"process-math\">\\(QQ^T \\ne I\\)<\/span>.",
  "body": " Construct a Counterexample: but   Consider the claim: If , then . Construct a counterexample satisfying all of these conditions:     Each column of has length .    The two columns of are orthogonal.    At least three of the six entries of are .     Then compute and , and explain why your matrix shows that the claim is false. You can build and check a matrix in .    Many matrices work. The one with the most zeros has two standard basis vectors of as its columns: Here is one with three zeros: For this second matrix and we get , and both vectors have squared length , as says they must.  No matrix can do better. The entries of are the dot products of the rows of , so would say that the three rows are orthonormal vectors in . By they would be linearly independent, and has no three linearly independent vectors ( ). The matrix is not the identity, but it is not junk either: a later subsection shows that it is a projection.   "
},
{
  "id": "fig-counterexample-orthonormal-columns",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-counterexample-orthonormal-columns",
  "type": "Figure",
  "number": "10.57",
  "title": "",
  "body": " Build and check your matrix. After it satisfies all three conditions, use Show verification to see and for it. Different valid matrices are accepted.   "
},
{
  "id": "fig-projection-line",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-projection-line",
  "type": "Figure",
  "number": "10.58",
  "title": "",
  "body": " Orthogonal projection onto a line. The vector is the multiple of for which what is left over, , is orthogonal to the line.   A vector b, the vector b parallel on a line through the origin, and the perpendicular vector b perp that joins their tips.        \\operatorname{Span}\\{\\vec{w}\\}         \\vec{b}_{\\perp}     \\vec{b}_{\\parallel}     \\vec{w}     \\vec{b}     \\vec{0}                   "
},
{
  "id": "eg-projecting-onto-line-r3",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-projecting-onto-line-r3",
  "type": "Example",
  "number": "10.59",
  "title": "Projecting onto a Line in <span class=\"process-math\">\\(\\R^3\\)<\/span>.",
  "body": " Projecting onto a Line in   Let and . Find , the part of along the line spanned by , and . Check that is orthogonal to .    Two dot products are needed: and . So , and Check: .  So splits into a vector on the line and a vector perpendicular to the line ( ). The three vectors are the sides of a right triangle, and can be checked on them:    "
},
{
  "id": "fig-projecting-onto-line-r3",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-projecting-onto-line-r3",
  "type": "Figure",
  "number": "10.60",
  "title": "",
  "body": " The vectors of : lies on the line spanned by , and is perpendicular to the line. In the web version the picture can be rotated.    The three coordinate axes and a thin olive line through the origin, the span of w. A short mustard arrow w runs from the origin along the line to the point 2, 1, 1, and a longer olive arrow b parallel continues along the line to the point 4, 2, 2. A dark arrow b runs from the origin to the point 2, 3, 5, above the line. A dashed wine arrow b perp runs from the tip of b parallel to the tip of b. A small square at the tip of b parallel marks the right angle between the line and b perp.     "
},
{
  "id": "fig-projection-plane",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-projection-plane",
  "type": "Figure",
  "number": "10.61",
  "title": "",
  "body": " Orthogonal projection onto a plane . As for a line, lies in the subspace and is orthogonal to it. In the web version the picture can be rotated.    A patch of a plane W through the origin, drawn with a grid. An olive arrow b parallel runs from the origin inside the plane. A dark arrow b runs from the origin to a point above the plane. A dashed wine arrow b perp rises from the tip of b parallel straight up to the tip of b. A small square at the tip of b parallel marks the right angle between the plane and b perp.     "
},
{
  "id": "thm-orthogonal-projection",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#thm-orthogonal-projection",
  "type": "Theorem",
  "number": "10.62",
  "title": "Orthogonal Projection.",
  "body": " Orthogonal Projection   Let be a subspace of with orthogonal basis , let be a vector in , and put       is in , and is in .     is the only vector with the two properties in (a): if is in and is in , then .     is the vector in closest to : for every in other than , .       (a) is a linear combination of the , so it is in . For each , orthogonality of the basis kills every term of except the th: So is orthogonal to every vector of a spanning set of . By part (b) of , that is enough to put it in : it is orthogonal to all of .  (b) Suppose is in and is in . Then is in , because both vectors on the right are and is a subspace. It is also in , because and are. By part (c) of , . So , that is, .  (c) For in , write . The first piece is in and the second is in , so they are orthogonal, and gives whenever , because then .   "
},
{
  "id": "def-orthogonal-projection",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#def-orthogonal-projection",
  "type": "Definition",
  "number": "10.63",
  "title": "Orthogonal Projection.",
  "body": " Orthogonal Projection   The vector of is called the orthogonal projection of onto . It is also written .   "
},
{
  "id": "eg-projecting-onto-plane",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-projecting-onto-plane",
  "type": "Example",
  "number": "10.64",
  "title": "Projecting onto a Plane.",
  "body": " Projecting onto a Plane   Let be the plane in with orthogonal basis , from , and let . Find and .    We have and , with and , so Check: and ( ).  Note that , a multiple of the third vector of , as it must be: is orthogonal to and , and is a line by , so spans .   "
},
{
  "id": "fig-projecting-onto-plane",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-projecting-onto-plane",
  "type": "Figure",
  "number": "10.65",
  "title": "",
  "body": " The plane of with its orthogonal basis . The projection lies in the plane, and is perpendicular to it. In the web version the picture can be rotated.    The three coordinate axes and a tilted patch of the plane W through the origin, drawn with a grid. Two mustard arrows from the origin lie in the plane: w 1 to the point 1, 1, 0 and w 2 to the point 1, negative 1, 2. An olive arrow b parallel runs from the origin inside the plane to the point seven thirds, two thirds, five thirds. A dark arrow b runs from the origin to the point 1, 2, 3, off the plane. A dashed wine arrow b perp runs from the tip of b parallel to the tip of b. A small square at the tip of b parallel marks the right angle between the plane and b perp.     "
},
{
  "id": "thm-projection-matrix",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#thm-projection-matrix",
  "type": "Theorem",
  "number": "10.66",
  "title": "The Projection Matrix.",
  "body": " The Projection Matrix   Let be an orthonormal basis of a subspace of , and let . Then for every in , The matrix satisfies and , and     By the entries of are . Multiplying by forms the linear combination of the columns of with those weights: The last step is the formula of , in which every denominator is .  Next, , because by , and .  Every lies in , and every in equals , so . Finally, means , that is, is in ; and conversely, if is in then every is , so . So .   "
},
{
  "id": "eg-projection-matrix-plane",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-projection-matrix-plane",
  "type": "Example",
  "number": "10.67",
  "title": "The Projection Matrix of a Plane.",
  "body": " The Projection Matrix of a Plane   Let be the plane of , with orthogonal basis , . Find the matrix of the orthogonal projection onto , and use it to project .     needs an orthonormal basis, so first divide each basis vector by its length: With , the proof of the theorem shows that for every , so . Each term is a column times a row, a matrix: The square roots have disappeared, and is symmetric, as the theorem says it must be. Then in agreement with .   "
},
{
  "id": "rem-simplest-projections",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#rem-simplest-projections",
  "type": "Remark",
  "number": "10.68",
  "title": "The Projections of Chapter 3.",
  "body": " The Projections of Chapter 3  The projections of are the simplest instances. Projection into the -axis of is orthogonal projection onto , and with the formula gives the matrix found in .  The projection onto the line in is an orthogonal projection only for , the case in which the direction it collapses is perpendicular to the line. Then gives again the matrix found there. For every other the matrix of that example satisfies but is not symmetric: applying it twice changes nothing, but it is not an orthogonal projection.  "
},
{
  "id": "thm-orthogonal-decomposition",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#thm-orthogonal-decomposition",
  "type": "Theorem",
  "number": "10.69",
  "title": "Orthogonal Decomposition.",
  "body": " Orthogonal Decomposition   Let be a subspace of . Every vector in can be written in exactly one way as with in and in . Here is the orthogonal projection of onto , and is the orthogonal projection of onto . Moreover and the distance from to , meaning the smallest value of for in , is .    The subspace has an orthogonal basis (the next section shows that every subspace has one), so applies to it. Existence and uniqueness are parts (a) and (b) of that theorem: by (a), is in and is in , and by (b) no other vector of can take the place of .  For the second claim, is in , and is in ( ). So by part (b), applied to the subspace , is the projection of onto .  The Pythagorean relation holds because and are orthogonal ( ), and the distance statement is part (c).   "
},
{
  "id": "eg-projection-complement-true-false",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-projection-complement-true-false",
  "type": "Example",
  "number": "10.70",
  "title": "True or False? The Decomposition in Matrix Form.",
  "body": " True or False? The Decomposition in Matrix Form   Let be the projection matrix onto a subspace of , so that for every in ( ). The decomposition can then be written with matrices. Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     For every in , .    True. .       is the projection matrix onto .    True. By , is the orthogonal projection of onto , and for every . So multiplying by projects onto , and the decomposition is the matrix identity applied to .      If is a nonzero vector in , then .    False. If is in , then , because the projection of a vector of is the vector itself. So : a vector of has no part in . The vectors with are the vectors of .       is the zero matrix.    True. , because . In words: is in , and the projection onto of a vector of is .    "
},
{
  "id": "eg-distance-point-plane",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-distance-point-plane",
  "type": "Example",
  "number": "10.71",
  "title": "Distance from a Point to a Plane.",
  "body": " Distance from a Point to a Plane   Find the distance from to the plane of , and check the Pythagorean relation of .    In we found The distance from to is the length of :   The Pythagorean relation checks: , , , and  shows the right triangle. Its longest side is itself: the origin is also a point of , and its distance from is , more than the distance measured along the perpendicular.   "
},
{
  "id": "fig-distance-point-plane",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#fig-distance-point-plane",
  "type": "Figure",
  "number": "10.72",
  "title": "",
  "body": " The distance from to the plane of is measured along the perpendicular: it is . The other two sides of the right triangle have lengths and . In the web version the picture can be rotated.    The three coordinate axes and a tilted patch of the plane W through the origin, drawn with a grid. A dark arrow b runs from the origin to the point 1, 2, 3, off the plane; it is labelled with its length, the square root of 14. An olive arrow b parallel runs from the origin inside the plane; it is labelled with its length, the square root of 26 thirds. A thick wine segment joins the tip of b parallel to the tip of b; it is labelled with its length, 4 over the square root of 3. A small square at the tip of b parallel marks the right angle between the plane and the wine segment.     "
},
{
  "id": "def-orthogonal-matrix",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#def-orthogonal-matrix",
  "type": "Definition",
  "number": "10.73",
  "title": "Orthogonal Matrix.",
  "body": " Orthogonal Matrix   An orthogonal matrix is a square matrix whose columns form an orthonormal basis of . Equivalently, is and .   "
},
{
  "id": "rem-orthogonal-matrix-name",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#rem-orthogonal-matrix-name",
  "type": "Remark",
  "number": "10.74",
  "title": "An Unfortunate Name.",
  "body": " An Unfortunate Name  The name is traditional and slightly unfortunate: the columns must be ortho normal , not merely orthogonal.  "
},
{
  "id": "thm-orthogonal-matrix-properties",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#thm-orthogonal-matrix-properties",
  "type": "Theorem",
  "number": "10.75",
  "title": "Properties of Orthogonal Matrices.",
  "body": " Properties of Orthogonal Matrices   Let be an orthogonal matrix.      is invertible and . Consequently as well, so the rows of are also orthonormal.     preserves dot products, lengths, distances, and angles.     .    The inverse of and the product of with another orthogonal matrix are orthogonal.       (a) exhibits a matrix that multiplies to give the identity, so is invertible by , and multiplying on the right by gives . Then . By , applied to , this says that the columns of , that is, the rows of , are orthonormal.  (b) This is and . Distances and angles are computed from dot products and lengths, so they are preserved too.  (c) Since ( ) and determinants multiply ( ),   (d) The inverse of is , and by (a), so is orthogonal. If and are orthogonal matrices, then so is orthogonal.   "
},
{
  "id": "eg-orthogonal-matrix-3x3",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-orthogonal-matrix-3x3",
  "type": "Example",
  "number": "10.76",
  "title": "A <span class=\"process-math\">\\(3 \\times 3\\)<\/span> Orthogonal Matrix.",
  "body": " A Orthogonal Matrix   Show that is an orthogonal matrix. Find and .    Each column has length , and different columns have dot product : So is orthogonal and . This particular is symmetric, so it is its own inverse.  For the determinant, takes the factor out three times, once for each row. Expanding what is left along the first row, one of the two values that allows.   "
},
{
  "id": "eg-orthogonal-matrices-2x2",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#eg-orthogonal-matrices-2x2",
  "type": "Example",
  "number": "10.77",
  "title": "The <span class=\"process-math\">\\(2 \\times 2\\)<\/span> Orthogonal Matrices.",
  "body": " The Orthogonal Matrices   Describe every orthogonal matrix.    The first column of a orthogonal matrix is a unit vector, so it is for some angle . The second column is a unit vector orthogonal to the first, and there are only two of those: . So every orthogonal matrix is one of   The first is the matrix of the rotation , , with determinant . The second has determinant . It is the matrix of the reflection in the line through the origin that makes the angle with the -axis. Indeed, the matrix found in for the line of slope has first column and second column , by the double-angle formulas. (For the line is the -axis.)  Rotations and reflections are thus exactly the orthogonal matrices.   "
},
{
  "id": "exer-coordinates-orthogonal-basis",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#exer-coordinates-orthogonal-basis",
  "type": "Exercise",
  "number": "10.3.7.1",
  "title": "",
  "body": "  Using the orthogonal basis of , write as a combination of .     , , , so .   "
},
{
  "id": "exer-projection-r4",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#exer-projection-r4",
  "type": "Exercise",
  "number": "10.3.7.2",
  "title": "",
  "body": "  Let and . Find , , and the distance from to .    The spanning vectors are orthogonal. , , and the distance is .   "
},
{
  "id": "exer-projection-matrix-line",
  "level": "2",
  "url": "sec-orthogonal-bases-projections.html#exer-projection-matrix-line",
  "type": "Exercise",
  "number": "10.3.7.3",
  "title": "",
  "body": "  Find the matrix of the orthogonal projection onto the line spanned by , and use it to project .     , and .   "
},
{
  "id": "sec-gram-schmidt",
  "level": "1",
  "url": "sec-gram-schmidt.html",
  "type": "Section",
  "number": "10.4",
  "title": "Finding Orthogonal Bases",
  "body": " Finding Orthogonal Bases   The formula for the orthogonal projection onto a subspace ( ) needs an orthogonal basis of the subspace, and most bases are not orthogonal. The Gram Schmidt algorithm solves this problem: starting from any basis of a subspace, it subtracts off projections one vector at a time and leaves an orthogonal basis behind. Recording the algorithm in matrix form produces the factorization, the orthogonal counterpart of the elementary-matrix factorization of .     The Gram Schmidt Algorithm  Begin with two linearly independent vectors . Keep the first: . The second is usually not orthogonal to , but we know how to fix that. Split into its projection onto the line spanned by and the perpendicular remainder, and keep only the remainder ( ): Then is orthogonal to , and since differs from by a multiple of , the pair spans the same plane as .   One step of Gram Schmidt: is minus its projection onto . Here , , , and .   The vector v 2, its projection p 2 onto the line of w 1, and the perpendicular remainder w 2 drawn from the origin.                     \\vec{w}_1 = \\vec{v}_1     \\vec{v}_2     \\vec{w}_2     \\vec{p}_2     \\vec{0}                      With more vectors the pattern continues: from each new vector subtract its projection onto the span of the orthogonal vectors already built.   Gram Schmidt   Given a basis of a subspace of , set     Each step has the same geometric meaning: is the part of that is perpendicular to everything built so far. In the whole process can be watched.   Gram Schmidt, Seen in Three Dimensions   Apply Gram Schmidt to and describe each step geometrically.    These three vectors form a basis of , and no two of them are orthogonal: , , and . They were chosen so that each step is easy to see.   Step 1. Keep the first vector: , along the -axis.   Step 2. The projection of onto the line of is the point of the line closest to the tip of . What is left over is the part of perpendicular to the line: In it is the dashed segment from the tip of to the tip of , moved to start at the origin. The plane of and , here the -plane, is also the plane of and .   Step 3. Call that plane . The projection of onto it is the point of the plane directly below the tip of , and is the part of that sticks out of the plane ( ).  So Gram Schmidt has replaced the slanted frame by the perpendicular frame . At each step the new vector keeps only the part of that is perpendicular to everything built so far, and the earlier vectors are never changed. With other starting vectors the same three steps take place in tilted lines and planes.     Step 2 of : is the projection of onto the line of , and is what is left over, the dashed perpendicular moved to the origin. In the web version the picture can be rotated.    The three coordinate axes and a faint patch of the xy-plane. A wine arrow w 1, equal to v 1, runs along the x-axis to the point 2, 0, 0. A dark arrow v 2 runs from the origin to the point 1, 2, 0 in the same plane. A mustard dot p 2 sits on the x-axis at the point 1, 0, 0, and a dashed wine segment runs from it to the tip of v 2, with a small square marking the right angle with the x-axis. A wine arrow w 2 runs along the y-axis to the point 0, 2, 0; a thin dashed grey segment joins its tip to the tip of v 2.       Step 3 of : is the projection of onto the plane spanned by and , and is the part of perpendicular to the plane. Together form an orthogonal basis of . In the web version the picture can be rotated.    The three coordinate axes and a shaded patch of the xy-plane, labelled W 2. Wine arrows w 1 and w 2 run along the x-axis and the y-axis to the points 2, 0, 0 and 0, 2, 0. A dark arrow v 3 runs from the origin to the point 1, 1, 2, above the plane. A mustard arrow p 3 runs from the origin to the point 1, 1, 0 in the plane, directly below the tip of v 3; thin dashed mustard segments join its tip to the points 1, 0, 0 and 0, 1, 0, halfway along w 1 and w 2. A dashed segment rises from the tip of p 3 to the tip of v 3, with a small square marking the right angle with the plane. A wine arrow w 3 runs up the z-axis to the point 0, 0, 2; a thin dashed grey segment joins its tip to the tip of v 3.      The video in shows the three steps in motion, with the general statement of each step under the picture. Write . At the end of the video the plane stands for , whatever its dimension. Going from to is always the same step, so it can be repeated until every has been used. This is the induction behind the next theorem.   Gram Schmidt for the basis of , and the same step in general: with in and in , so extends the orthogonal basis of to an orthogonal basis of .     Gram Schmidt Produces an Orthogonal Basis   In , the vectors form an orthogonal basis of . Moreover, for each ,     Argue one step at a time. Suppose are already known to be an orthogonal basis of . The formula for in , with in place of , says , where is the projection of onto , computed with that orthogonal basis. So by part (a) of , is in : it is orthogonal to each earlier . It is nonzero, because otherwise would equal and lie in , contradicting the independence of the 's.  It remains to compare the spans. Every vector of has the form with in and a scalar, and every vector of has the form with in . Since , Because is in , so are and . The first line therefore puts every vector of the first span into the second, and the second line puts every vector of the second span into the first. So the two spans are equal.  Thus is an orthogonal set of nonzero vectors spanning . By it is linearly independent, so it is an orthogonal basis of that span, and we may continue until .     Every Subspace Has an Orthonormal Basis   Every nonzero subspace of has an orthogonal basis, and therefore an orthonormal basis.    A nonzero subspace has a basis ( ). Gram Schmidt turns it into an orthogonal basis of by , and dividing each vector by its length turns that into an orthonormal basis.    This corollary completes the work of . The results there on the orthogonal projection ( ) and the decomposition ( ) were stated for a subspace with an orthogonal basis, and now we know that every subspace has one.   Gram Schmidt in   Apply the algorithm to , , .    First , with . Since , with . Next and , so Check: and .     Clearing Fractions  Multiplying a vector by a nonzero scalar does not change what it is orthogonal to. So at any stage a may be replaced by a convenient multiple before continuing. In we could use and . Together with these are, up to sign, the orthogonal basis that appeared from nowhere in . Now we know where it came from.    Gram Schmidt in   Find an orthogonal basis for the subspace of with basis      and . Since , with . Then and , so The three vectors are mutually orthogonal, and they span .       From Orthogonal to Orthonormal  To turn the orthogonal basis into an orthonormal one, divide each vector by its length: Whether this is worth doing depends on the purpose. Normalizing costs square roots, which is why hand computations usually postpone it. In exchange every later formula becomes simpler, since each becomes : coordinates are plain dot products, as in , and the projection matrix is , as in . In all three vectors have length , so the orthonormal basis is . In it is    Extending to all of . An orthonormal basis of a subspace can always be enlarged to an orthonormal basis of : find a basis of by the recipe of , run Gram Schmidt on it, and normalize. The new vectors are orthogonal to everything in , and by there are of them. So together with the basis of they make orthonormal vectors in , an orthonormal basis of ( ).   Completing an Orthonormal Basis   Extend to an orthonormal basis of .    Here is the line spanned by , and is the plane , with basis , . Gram Schmidt keeps the first and replaces the second by or, clearing fractions, . Normalizing,     Sage will carry out Gram Schmidt exactly. Its method works on the rows of a matrix, so enter the vectors as rows. It returns the orthogonal vectors (not normalized) as the rows of G .   The rows of G are , , and , matching .     The Factorization  Gram Schmidt builds the 's from the 's. Read backwards, it expresses each in terms of the orthonormal vectors and no others, because lies in by . By the coordinate formula ,    shows this for the vectors of . There Gram Schmidt produced , so , and reading backwards gives The first vector lies on the line of , the second in the plane of and , and only the third needs . Arranged as columns, the coefficients form an upper triangular array: Because the 's of this example are the standard basis vectors, the coefficients are simply the coordinates of the 's. In general the 's are tilted, and the coefficients are the dot products .   The vectors of written in terms of the orthonormal vectors that Gram Schmidt produced from them. The vector lies on the line of , lies in the plane of and , and only needs . The dashed paths take the steps along , , in turn. In the web version the picture can be rotated.    The three coordinate axes and a shaded patch of the xy-plane, labelled span of u 1 and u 2. Short wine arrows u 1, u 2, u 3 of length 1 run along the x-, y- and z-axes. Dark arrows run from the origin to the tips of v 1 at the point 2, 0, 0 on the x-axis, v 2 at the point 1, 2, 0 in the plane, and v 3 at the point 1, 1, 2 above the plane. Dashed mustard paths start at the tip of u 1: one runs parallel to the y-axis to the tip of v 2; the other runs parallel to the y-axis to the point 1, 1, 0 and then straight up to the tip of v 3.      Stack the equations , one for each , side by side and they become a single matrix equation.   The Factorization   Let be an matrix with linearly independent columns. Then where is an matrix whose columns form an orthonormal basis of , and is an upper triangular matrix with positive diagonal entries. In particular is invertible.    Let be the columns of , apply Gram Schmidt and normalize to get , and let . Let be the matrix with entries for and for . Equation says that the th column of is times the th column of , so . Multiplying by and using ( ) gives .  For the diagonal, with in , and is orthogonal to , so The determinant of a triangular matrix is the product of its diagonal entries ( ), so and is invertible ( ).    By , the diagonal of records the lengths of the Gram Schmidt vectors, and the entries above the diagonal record the projection coefficients that were subtracted off.   for a Matrix   Find the factorization of .    The columns are and . The first, , has length , and , so , of length . Hence Check the second column: .     for a Matrix   Find the factorization of , whose columns are the vectors of .    The orthonormal vectors were found when we normalized this basis . They are the columns of and The diagonal entries , , and are the lengths of from . Since is square, is an orthogonal matrix ( ).     Why Software Prefers  Row reduction factors a matrix into elementary matrices ( ), which can stretch vectors by large amounts, so small rounding errors in the data can be magnified along the way. An orthogonal factor changes no lengths at all ( ), so it cannot magnify an error. For this reason numerical software solves least-squares problems, and computes eigenvalues, with factorizations built from orthogonal matrices instead of with row reduction. The programs do not run Gram Schmidt exactly as written here, which has rounding troubles of its own, but they compute the same and .      The Geometry of  A square matrix with linearly independent columns can change both the shape and the orientation of an object. The factorization separates the two effects. Since , the matrix acts first and second: the triangular factor deforms the object, and the orthogonal factor then moves the deformed object without changing its shape, because it preserves lengths, distances, and angles ( ).   Shape and Orientation of a Transformed Cube   Let Find the factorization of by Gram Schmidt, and describe what and do to the unit cube, the cube with edges at the origin.    The columns of are the images of , the three edges of the transformed cube that meet at the origin:    Step 1. The first edge already has length , so .   Step 2. Since , removing the part of the second edge along leaves    Step 3. The third edge is already perpendicular to both: and . Its length is , so .  Reading the steps backwards, , , and . The coefficients are the columns of :    What does. It maps to : a shear in the -direction proportional to , like the horizontal shear of , together with a stretch by the factor in the -direction. (Here the two operations can be done in either order.) The cube becomes a slanted box, a parallelepiped, of volume by ( ).   What does. It has the form It fixes and turns the -plane through , from the positive -axis towards the positive -axis: it is the rotation through about the -axis. It preserves lengths, angles, and volumes, so the box is moved but not deformed ( ). In particular the final box has volume ( ) as well.     The factor of turns the unit cube (dashed) into a slanted box of volume . The coloured edges are the images of , the columns of . In the web version the picture can be rotated.    The three coordinate axes, the unit cube drawn with dashed grey edges, and a shaded slanted box with one corner at the origin. Its three edges at the origin are coloured: a wine arrow R e 1 along the x-axis to the point 1, 0, 0, an olive arrow R e 2 to the point 1, 1, 0, leaning in the x-direction, and a mustard arrow R e 3 up the z-axis to the point 0, 0, 2, twice as tall as the cube.       The factor of turns the box (cube) (dashed) through about the -axis without deforming it. The coloured edges are the columns of , the images of under . In the web version the picture can be rotated.    The three coordinate axes, with the y-axis drawn darker as the axis of the rotation. The slanted box of the previous figure is drawn with dashed grey edges. A shaded box of the same shape has one corner at the origin and is tipped forward: its three edges at the origin are a wine arrow A e 1, which points along the x-axis and down at 45 degrees, an olive arrow A e 2, and a mustard arrow A e 3, which points up and to the right at 45 degrees. A dashed mustard arc with an arrowhead shows the tip of the tall edge turning through 45 degrees from the z-axis towards the x-axis.       What Gram Schmidt Does Geometrically  Gram Schmidt extracts an orthonormal coordinate system from the edges of the deformed cube. The matrix records the coordinates of the edges in that system, and places those coordinates back into . The zeros below the diagonal of appear because each edge lies in the span of the first vectors .    Separating shape from orientation. The amounts of shear, stretch, and rotation can be changed independently. Consider, for , The matrix of is . The transformed cube has volume , whatever and are. The angle ( ) between the images of and does not depend on either, because preserves angles ( ). It can be read off from and : So changing changes the angle between these two edges without changing the volume, changing changes the volume without changing that angle, and changing moves the whole box rigidly.   The General Picture  Every invertible matrix has a factorization in which has positive diagonal entries ( ). Let be the diagonal matrix of those entries. Then , where is upper triangular with 's on the diagonal. Such a is a product of elementary matrices of the row-replacement type ( ), each of which is a shear . So is a sequence of shears followed by stretches along the coordinate axes.  The orthogonal factor then moves the resulting shape rigidly. Since and , the sign of is the sign of . If , then , and is a rotation about some axis through the origin (a fact we do not prove here). If , then , and reverses orientation: it is a reflection, or a rotation combined with a reflection.    Redesign the Transformed Cube   A designer transforms the unit cube with , using the matrices and of and . For each goal the designer keeps one factor of and replaces the other. Enter the numbers, then select Check Me to see feedback. You can change an answer and check again.     Remove the deformation but keep the rotation: replace by with = and = .        Yes: with there is no shear.       With the shear is still there: the second edge still leans in the -direction.       Without any deformation, must be the identity matrix. Which value of puts a above the diagonal?         Yes: with there is no stretch, so and the new transformation is the rotation alone.       With the stretch in the -direction is still there.       With the cube would be flattened to volume . Every diagonal entry of the identity matrix is .       Without any deformation, must be the identity matrix. Which value of gives the identity?         Remove the rotation but keep the deformation: replace by the identity. The new transformation is with = and = .        Yes: the deformation of is , and it stays.       With the shear would be gone, but the shear is part of the deformation that should stay.       The deformation is the factor of . Which is it?         Yes: the new transformation is , the original shear and stretch without the final rotation.       With the stretch would be gone, but the stretch is part of the deformation that should stay.       The deformation is the factor of . Which is it?         Double the volume of the transformed cube, keeping the rotation and the shear coefficient: replace by with = and = .        Yes: the shear coefficient stays .       The shear coefficient is to be kept, and changing does not change the volume anyway: the volume is .       The shear coefficient is to be kept. What is it in ?         Yes: the volume is , twice the volume of the original box.       With the volume is still , the volume of the original box. It should double.       The volume is itself, so gives volume , not twice .       The volume of the transformed cube is . The original box has volume .         Make the first two edges perpendicular, keeping the volume and the rotation : replace by with = and = .        Yes: exactly when , so the first two edges now meet at instead of .       With , : the edges still meet at .       By , the edges are perpendicular when is .         Yes: the volume stays .       With the volume would drop to . It should stay .       The volume of the transformed cube is , and it should stay what it is for .           Practice: Gram Schmidt and    Apply Gram Schmidt to , .     and .      Find an orthogonal basis for the subspace of spanned by , , .     , , ; or, clearing fractions, , , .      Find the factorization of .    From , and , so      "
},
{
  "id": "fig-gram-schmidt-step-2d",
  "level": "2",
  "url": "sec-gram-schmidt.html#fig-gram-schmidt-step-2d",
  "type": "Figure",
  "number": "10.78",
  "title": "",
  "body": " One step of Gram Schmidt: is minus its projection onto . Here , , , and .   The vector v 2, its projection p 2 onto the line of w 1, and the perpendicular remainder w 2 drawn from the origin.                     \\vec{w}_1 = \\vec{v}_1     \\vec{v}_2     \\vec{w}_2     \\vec{p}_2     \\vec{0}                     "
},
{
  "id": "alg-gram-schmidt",
  "level": "2",
  "url": "sec-gram-schmidt.html#alg-gram-schmidt",
  "type": "Algorithm",
  "number": "10.79",
  "title": "Gram–Schmidt.",
  "body": " Gram Schmidt   Given a basis of a subspace of , set    "
},
{
  "id": "eg-gram-schmidt-3d-picture",
  "level": "2",
  "url": "sec-gram-schmidt.html#eg-gram-schmidt-3d-picture",
  "type": "Example",
  "number": "10.80",
  "title": "Gram–Schmidt, Seen in Three Dimensions.",
  "body": " Gram Schmidt, Seen in Three Dimensions   Apply Gram Schmidt to and describe each step geometrically.    These three vectors form a basis of , and no two of them are orthogonal: , , and . They were chosen so that each step is easy to see.   Step 1. Keep the first vector: , along the -axis.   Step 2. The projection of onto the line of is the point of the line closest to the tip of . What is left over is the part of perpendicular to the line: In it is the dashed segment from the tip of to the tip of , moved to start at the origin. The plane of and , here the -plane, is also the plane of and .   Step 3. Call that plane . The projection of onto it is the point of the plane directly below the tip of , and is the part of that sticks out of the plane ( ).  So Gram Schmidt has replaced the slanted frame by the perpendicular frame . At each step the new vector keeps only the part of that is perpendicular to everything built so far, and the earlier vectors are never changed. With other starting vectors the same three steps take place in tilted lines and planes.   "
},
{
  "id": "fig-gram-schmidt-step2-3d",
  "level": "2",
  "url": "sec-gram-schmidt.html#fig-gram-schmidt-step2-3d",
  "type": "Figure",
  "number": "10.81",
  "title": "",
  "body": " Step 2 of : is the projection of onto the line of , and is what is left over, the dashed perpendicular moved to the origin. In the web version the picture can be rotated.    The three coordinate axes and a faint patch of the xy-plane. A wine arrow w 1, equal to v 1, runs along the x-axis to the point 2, 0, 0. A dark arrow v 2 runs from the origin to the point 1, 2, 0 in the same plane. A mustard dot p 2 sits on the x-axis at the point 1, 0, 0, and a dashed wine segment runs from it to the tip of v 2, with a small square marking the right angle with the x-axis. A wine arrow w 2 runs along the y-axis to the point 0, 2, 0; a thin dashed grey segment joins its tip to the tip of v 2.     "
},
{
  "id": "fig-gram-schmidt-step3-3d",
  "level": "2",
  "url": "sec-gram-schmidt.html#fig-gram-schmidt-step3-3d",
  "type": "Figure",
  "number": "10.82",
  "title": "",
  "body": " Step 3 of : is the projection of onto the plane spanned by and , and is the part of perpendicular to the plane. Together form an orthogonal basis of . In the web version the picture can be rotated.    The three coordinate axes and a shaded patch of the xy-plane, labelled W 2. Wine arrows w 1 and w 2 run along the x-axis and the y-axis to the points 2, 0, 0 and 0, 2, 0. A dark arrow v 3 runs from the origin to the point 1, 1, 2, above the plane. A mustard arrow p 3 runs from the origin to the point 1, 1, 0 in the plane, directly below the tip of v 3; thin dashed mustard segments join its tip to the points 1, 0, 0 and 0, 1, 0, halfway along w 1 and w 2. A dashed segment rises from the tip of p 3 to the tip of v 3, with a small square marking the right angle with the plane. A wine arrow w 3 runs up the z-axis to the point 0, 0, 2; a thin dashed grey segment joins its tip to the tip of v 3.     "
},
{
  "id": "fig-gram-schmidt-video",
  "level": "2",
  "url": "sec-gram-schmidt.html#fig-gram-schmidt-video",
  "type": "Figure",
  "number": "10.83",
  "title": "",
  "body": " Gram Schmidt for the basis of , and the same step in general: with in and in , so extends the orthogonal basis of to an orthogonal basis of .   "
},
{
  "id": "thm-gram-schmidt",
  "level": "2",
  "url": "sec-gram-schmidt.html#thm-gram-schmidt",
  "type": "Theorem",
  "number": "10.84",
  "title": "Gram–Schmidt Produces an Orthogonal Basis.",
  "body": " Gram Schmidt Produces an Orthogonal Basis   In , the vectors form an orthogonal basis of . Moreover, for each ,     Argue one step at a time. Suppose are already known to be an orthogonal basis of . The formula for in , with in place of , says , where is the projection of onto , computed with that orthogonal basis. So by part (a) of , is in : it is orthogonal to each earlier . It is nonzero, because otherwise would equal and lie in , contradicting the independence of the 's.  It remains to compare the spans. Every vector of has the form with in and a scalar, and every vector of has the form with in . Since , Because is in , so are and . The first line therefore puts every vector of the first span into the second, and the second line puts every vector of the second span into the first. So the two spans are equal.  Thus is an orthogonal set of nonzero vectors spanning . By it is linearly independent, so it is an orthogonal basis of that span, and we may continue until .   "
},
{
  "id": "cor-orthogonal-basis-exists",
  "level": "2",
  "url": "sec-gram-schmidt.html#cor-orthogonal-basis-exists",
  "type": "Corollary",
  "number": "10.85",
  "title": "Every Subspace Has an Orthonormal Basis.",
  "body": " Every Subspace Has an Orthonormal Basis   Every nonzero subspace of has an orthogonal basis, and therefore an orthonormal basis.    A nonzero subspace has a basis ( ). Gram Schmidt turns it into an orthogonal basis of by , and dividing each vector by its length turns that into an orthonormal basis.   "
},
{
  "id": "eg-gram-schmidt-r3",
  "level": "2",
  "url": "sec-gram-schmidt.html#eg-gram-schmidt-r3",
  "type": "Example",
  "number": "10.86",
  "title": "Gram–Schmidt in <span class=\"process-math\">\\(\\R^3\\)<\/span>.",
  "body": " Gram Schmidt in   Apply the algorithm to , , .    First , with . Since , with . Next and , so Check: and .   "
},
{
  "id": "rem-clearing-fractions",
  "level": "2",
  "url": "sec-gram-schmidt.html#rem-clearing-fractions",
  "type": "Remark",
  "number": "10.87",
  "title": "Clearing Fractions.",
  "body": " Clearing Fractions  Multiplying a vector by a nonzero scalar does not change what it is orthogonal to. So at any stage a may be replaced by a convenient multiple before continuing. In we could use and . Together with these are, up to sign, the orthogonal basis that appeared from nowhere in . Now we know where it came from.  "
},
{
  "id": "eg-gram-schmidt-r4",
  "level": "2",
  "url": "sec-gram-schmidt.html#eg-gram-schmidt-r4",
  "type": "Example",
  "number": "10.88",
  "title": "Gram–Schmidt in <span class=\"process-math\">\\(\\R^4\\)<\/span>.",
  "body": " Gram Schmidt in   Find an orthogonal basis for the subspace of with basis      and . Since , with . Then and , so The three vectors are mutually orthogonal, and they span .   "
},
{
  "id": "eg-completing-orthonormal-basis",
  "level": "2",
  "url": "sec-gram-schmidt.html#eg-completing-orthonormal-basis",
  "type": "Example",
  "number": "10.89",
  "title": "Completing an Orthonormal Basis.",
  "body": " Completing an Orthonormal Basis   Extend to an orthonormal basis of .    Here is the line spanned by , and is the plane , with basis , . Gram Schmidt keeps the first and replaces the second by or, clearing fractions, . Normalizing,    "
},
{
  "id": "fig-qr-read-backwards",
  "level": "2",
  "url": "sec-gram-schmidt.html#fig-qr-read-backwards",
  "type": "Figure",
  "number": "10.90",
  "title": "",
  "body": " The vectors of written in terms of the orthonormal vectors that Gram Schmidt produced from them. The vector lies on the line of , lies in the plane of and , and only needs . The dashed paths take the steps along , , in turn. In the web version the picture can be rotated.    The three coordinate axes and a shaded patch of the xy-plane, labelled span of u 1 and u 2. Short wine arrows u 1, u 2, u 3 of length 1 run along the x-, y- and z-axes. Dark arrows run from the origin to the tips of v 1 at the point 2, 0, 0 on the x-axis, v 2 at the point 1, 2, 0 in the plane, and v 3 at the point 1, 1, 2 above the plane. Dashed mustard paths start at the tip of u 1: one runs parallel to the y-axis to the tip of v 2; the other runs parallel to the y-axis to the point 1, 1, 0 and then straight up to the tip of v 3.     "
},
{
  "id": "thm-qr-factorization",
  "level": "2",
  "url": "sec-gram-schmidt.html#thm-qr-factorization",
  "type": "Theorem",
  "number": "10.91",
  "title": "The <span class=\"process-math\">\\(QR\\)<\/span> Factorization.",
  "body": " The Factorization   Let be an matrix with linearly independent columns. Then where is an matrix whose columns form an orthonormal basis of , and is an upper triangular matrix with positive diagonal entries. In particular is invertible.    Let be the columns of , apply Gram Schmidt and normalize to get , and let . Let be the matrix with entries for and for . Equation says that the th column of is times the th column of , so . Multiplying by and using ( ) gives .  For the diagonal, with in , and is orthogonal to , so The determinant of a triangular matrix is the product of its diagonal entries ( ), so and is invertible ( ).   "
},
{
  "id": "eg-qr-3x2",
  "level": "2",
  "url": "sec-gram-schmidt.html#eg-qr-3x2",
  "type": "Example",
  "number": "10.92",
  "title": "<span class=\"process-math\">\\(QR\\)<\/span> for a <span class=\"process-math\">\\(3 \\times 2\\)<\/span> Matrix.",
  "body": " for a Matrix   Find the factorization of .    The columns are and . The first, , has length , and , so , of length . Hence Check the second column: .   "
},
{
  "id": "eg-qr-3x3",
  "level": "2",
  "url": "sec-gram-schmidt.html#eg-qr-3x3",
  "type": "Example",
  "number": "10.93",
  "title": "<span class=\"process-math\">\\(QR\\)<\/span> for a <span class=\"process-math\">\\(3 \\times 3\\)<\/span> Matrix.",
  "body": " for a Matrix   Find the factorization of , whose columns are the vectors of .    The orthonormal vectors were found when we normalized this basis . They are the columns of and The diagonal entries , , and are the lengths of from . Since is square, is an orthogonal matrix ( ).   "
},
{
  "id": "rem-why-qr",
  "level": "2",
  "url": "sec-gram-schmidt.html#rem-why-qr",
  "type": "Remark",
  "number": "10.94",
  "title": "Why Software Prefers <span class=\"process-math\">\\(QR\\)<\/span>.",
  "body": " Why Software Prefers  Row reduction factors a matrix into elementary matrices ( ), which can stretch vectors by large amounts, so small rounding errors in the data can be magnified along the way. An orthogonal factor changes no lengths at all ( ), so it cannot magnify an error. For this reason numerical software solves least-squares problems, and computes eigenvalues, with factorizations built from orthogonal matrices instead of with row reduction. The programs do not run Gram Schmidt exactly as written here, which has rounding troubles of its own, but they compute the same and .  "
},
{
  "id": "eg-qr-unit-cube",
  "level": "2",
  "url": "sec-gram-schmidt.html#eg-qr-unit-cube",
  "type": "Example",
  "number": "10.95",
  "title": "Shape and Orientation of a Transformed Cube.",
  "body": " Shape and Orientation of a Transformed Cube   Let Find the factorization of by Gram Schmidt, and describe what and do to the unit cube, the cube with edges at the origin.    The columns of are the images of , the three edges of the transformed cube that meet at the origin:    Step 1. The first edge already has length , so .   Step 2. Since , removing the part of the second edge along leaves    Step 3. The third edge is already perpendicular to both: and . Its length is , so .  Reading the steps backwards, , , and . The coefficients are the columns of :    What does. It maps to : a shear in the -direction proportional to , like the horizontal shear of , together with a stretch by the factor in the -direction. (Here the two operations can be done in either order.) The cube becomes a slanted box, a parallelepiped, of volume by ( ).   What does. It has the form It fixes and turns the -plane through , from the positive -axis towards the positive -axis: it is the rotation through about the -axis. It preserves lengths, angles, and volumes, so the box is moved but not deformed ( ). In particular the final box has volume ( ) as well.   "
},
{
  "id": "fig-qr-cube-shear",
  "level": "2",
  "url": "sec-gram-schmidt.html#fig-qr-cube-shear",
  "type": "Figure",
  "number": "10.96",
  "title": "",
  "body": " The factor of turns the unit cube (dashed) into a slanted box of volume . The coloured edges are the images of , the columns of . In the web version the picture can be rotated.    The three coordinate axes, the unit cube drawn with dashed grey edges, and a shaded slanted box with one corner at the origin. Its three edges at the origin are coloured: a wine arrow R e 1 along the x-axis to the point 1, 0, 0, an olive arrow R e 2 to the point 1, 1, 0, leaning in the x-direction, and a mustard arrow R e 3 up the z-axis to the point 0, 0, 2, twice as tall as the cube.     "
},
{
  "id": "fig-qr-cube-rotate",
  "level": "2",
  "url": "sec-gram-schmidt.html#fig-qr-cube-rotate",
  "type": "Figure",
  "number": "10.97",
  "title": "",
  "body": " The factor of turns the box (cube) (dashed) through about the -axis without deforming it. The coloured edges are the columns of , the images of under . In the web version the picture can be rotated.    The three coordinate axes, with the y-axis drawn darker as the axis of the rotation. The slanted box of the previous figure is drawn with dashed grey edges. A shaded box of the same shape has one corner at the origin and is tipped forward: its three edges at the origin are a wine arrow A e 1, which points along the x-axis and down at 45 degrees, an olive arrow A e 2, and a mustard arrow A e 3, which points up and to the right at 45 degrees. A dashed mustard arc with an arrowhead shows the tip of the tall edge turning through 45 degrees from the z-axis towards the x-axis.     "
},
{
  "id": "rem-gram-schmidt-frame",
  "level": "2",
  "url": "sec-gram-schmidt.html#rem-gram-schmidt-frame",
  "type": "Remark",
  "number": "10.98",
  "title": "What Gram–Schmidt Does Geometrically.",
  "body": " What Gram Schmidt Does Geometrically  Gram Schmidt extracts an orthonormal coordinate system from the edges of the deformed cube. The matrix records the coordinates of the edges in that system, and places those coordinates back into . The zeros below the diagonal of appear because each edge lies in the span of the first vectors .  "
},
{
  "id": "rem-qr-general-picture",
  "level": "2",
  "url": "sec-gram-schmidt.html#rem-qr-general-picture",
  "type": "Remark",
  "number": "10.99",
  "title": "The General Picture.",
  "body": " The General Picture  Every invertible matrix has a factorization in which has positive diagonal entries ( ). Let be the diagonal matrix of those entries. Then , where is upper triangular with 's on the diagonal. Such a is a product of elementary matrices of the row-replacement type ( ), each of which is a shear . So is a sequence of shears followed by stretches along the coordinate axes.  The orthogonal factor then moves the resulting shape rigidly. Since and , the sign of is the sign of . If , then , and is a rotation about some axis through the origin (a fact we do not prove here). If , then , and reverses orientation: it is a reflection, or a rotation combined with a reflection.  "
},
{
  "id": "ck-shape-orientation",
  "level": "2",
  "url": "sec-gram-schmidt.html#ck-shape-orientation",
  "type": "Checkpoint",
  "number": "10.100",
  "title": "Redesign the Transformed Cube.",
  "body": " Redesign the Transformed Cube   A designer transforms the unit cube with , using the matrices and of and . For each goal the designer keeps one factor of and replaces the other. Enter the numbers, then select Check Me to see feedback. You can change an answer and check again.     Remove the deformation but keep the rotation: replace by with = and = .        Yes: with there is no shear.       With the shear is still there: the second edge still leans in the -direction.       Without any deformation, must be the identity matrix. Which value of puts a above the diagonal?         Yes: with there is no stretch, so and the new transformation is the rotation alone.       With the stretch in the -direction is still there.       With the cube would be flattened to volume . Every diagonal entry of the identity matrix is .       Without any deformation, must be the identity matrix. Which value of gives the identity?         Remove the rotation but keep the deformation: replace by the identity. The new transformation is with = and = .        Yes: the deformation of is , and it stays.       With the shear would be gone, but the shear is part of the deformation that should stay.       The deformation is the factor of . Which is it?         Yes: the new transformation is , the original shear and stretch without the final rotation.       With the stretch would be gone, but the stretch is part of the deformation that should stay.       The deformation is the factor of . Which is it?         Double the volume of the transformed cube, keeping the rotation and the shear coefficient: replace by with = and = .        Yes: the shear coefficient stays .       The shear coefficient is to be kept, and changing does not change the volume anyway: the volume is .       The shear coefficient is to be kept. What is it in ?         Yes: the volume is , twice the volume of the original box.       With the volume is still , the volume of the original box. It should double.       The volume is itself, so gives volume , not twice .       The volume of the transformed cube is . The original box has volume .         Make the first two edges perpendicular, keeping the volume and the rotation : replace by with = and = .        Yes: exactly when , so the first two edges now meet at instead of .       With , : the edges still meet at .       By , the edges are perpendicular when is .         Yes: the volume stays .       With the volume would drop to . It should stay .       The volume of the transformed cube is , and it should stay what it is for .       "
},
{
  "id": "exer-gram-schmidt-two",
  "level": "2",
  "url": "sec-gram-schmidt.html#exer-gram-schmidt-two",
  "type": "Exercise",
  "number": "10.4.5.1",
  "title": "",
  "body": "  Apply Gram Schmidt to , .     and .   "
},
{
  "id": "exer-gram-schmidt-r4",
  "level": "2",
  "url": "sec-gram-schmidt.html#exer-gram-schmidt-r4",
  "type": "Exercise",
  "number": "10.4.5.2",
  "title": "",
  "body": "  Find an orthogonal basis for the subspace of spanned by , , .     , , ; or, clearing fractions, , , .   "
},
{
  "id": "exer-qr-3x2",
  "level": "2",
  "url": "sec-gram-schmidt.html#exer-qr-3x2",
  "type": "Exercise",
  "number": "10.4.5.3",
  "title": "",
  "body": "  Find the factorization of .    From , and , so    "
},
{
  "id": "sec-least-squares",
  "level": "1",
  "url": "sec-least-squares.html",
  "type": "Section",
  "number": "10.5",
  "title": "Orthogonal Least Squares",
  "body": " Orthogonal Least Squares   A system with more equations than unknowns is usually inconsistent: the vector does not lie in . The method of least squares asks instead for the that makes as close to as possible, and a creative use of orthogonality answers this question. This section derives the normal equations, solves them efficiently with the factorization, and applies the method to the problem that motivates it in practice: fitting a line or curve to data.  This section is written so that it can be read directly after . Remarks point out the connections with and for readers who have studied them.     Inconsistent Systems and the Least-Squares Problem  Consider the system that is, with The first two equations force , and then the third fails. There is no solution: the system is inconsistent ( ). In that was the end of the story. But if the three equations are three measurements, each a little wrong, then no solution is not a practical answer. We still want the values of and that come closest to satisfying all three.   Closest needs a measure of the failure. For any , the vector lists how far each equation is from being satisfied, and we measure its size by its length ( ).   Least-Squares Solution   Let be an matrix and a vector in . A least-squares solution of is a vector in such that for every in . The vector is the residual , and its length is the least-squares error .    The name comes from the formula a least-squares solution makes the sum of the squares of the errors as small as possible. If the system happens to be consistent, its ordinary solutions are its least-squares solutions, with error .  Before any linear algebra, the system can be handled with the tools of multivariable calculus: the sum of the squared errors is a function of and , and we want its minimum.   The Closest Point by Calculus   Graph the three equations of the system as lines in the -plane. Then use calculus to find the point that makes the sum of the squared errors as small as possible.    Each equation is a line ( ). The lines and meet at , which is not on the third line . The three lines bound a triangle with corners , , , and no point lies on all three: that is the inconsistency, in a picture.  The sum of the squared errors is Its partial derivatives are Setting both equal to zero and dividing by gives whose only solution is . The second partial derivatives are and , so with . By the second derivative test this critical point is a minimum, and since is a quadratic whose graph is a bowl opening upward, it is the absolute minimum. The smallest value is so the smallest possible error is .  The point sits inside the triangle, on its line of symmetry . The first two terms of are the squared distances from to the lines and . The distance to the third line is , so the third term is twice its square: the error in an equation is not quite the distance to its line, and here the third line counts double. Closest means closest in the sense of the errors in the equations as they are written.     The three equations of the system as lines in the -plane. They bound the shaded triangle, and no point lies on all three. The point makes the sum of the squared errors smallest; the dashed segments are its perpendiculars to the three lines.   Three lines forming a triangle, with the least-squares point inside it and dashed perpendiculars to the three lines.            x_1 = 1     x_2 = 1     x_1 + x_2 = 0          \\vec{x}_*                   Here is the geometry behind the answer. As ranges over , the vector ranges over the column space of ( ). So we are looking for the point of closest to ( ). The picture suggests where it is: directly below  , at the point where the residual meets at a right angle.   The least-squares problem. Every lies in the plane , and does not. The closest point is the one whose residual is orthogonal to the plane; any other is farther from , as the dashed segment shows. In the web version the picture can be rotated.    A shaded plane, labelled Col A, seen from above at an angle, with the origin marked in it. A dark arrow b rises from the origin to a point above the plane. An olive arrow A x star runs from the origin, inside the plane, to the point directly below the tip of b. A wine arrow, the residual b minus A x star, rises from there straight up to the tip of b, and a small square marks its right angle with the plane. A mustard dot A x marks another point of the plane, nearer the front, and a dashed grey segment joins it to the tip of b; this segment is longer than the residual.         The Normal Equations  The condition suggested by the picture is that the residual be orthogonal to . By that is a statement about :    Normal Equations   The normal equations for are the system     If is , then is : the normal equations are a square system, however many equations the original system had. They are obtained by multiplying both sides of by . ( Normal is another word for perpendicular.)   Least Squares with Independent Columns   Let be an matrix with linearly independent columns. Then is invertible, and for every in the system has exactly one least-squares solution, namely the solution of the normal equations :     The proof has three steps.   Step 1: is invertible. Suppose . Then, by and , so , and therefore because the columns of are linearly independent ( ). So the homogeneous system has only the trivial solution, and the square matrix is invertible by the equivalence of conditions (1) and (2) of .   Step 2: the residual is orthogonal to . Let . Then , that is, , so by the residual is orthogonal to every vector of the form .   Step 3: nothing does better. Let be any vector in , and write By Step 2 the two pieces on the right are orthogonal, so the Pythagorean theorem ( ) gives and therefore, since lengths are not negative, So is a least-squares solution. Equality holds only when , which by independence of the columns means . So it is the only one.     What the Proof Used  Notice what the proof used: the dot product, the Pythagorean theorem ( ), and the single fact ( ). The picture of was a guide, but every step is algebra, valid in any dimension.    Solving the Normal Equations   Find the least-squares solution of the system at the start of this section, and compare it with the answer of .    Here so The normal equations , have the solution , the same point that calculus found in . That is no coincidence: the normal equations are exactly the equations that calculus produced there, and divided by . In general the gradient of is , so setting the gradient equal to zero gives the normal equations.  Then and , the smallest error found by calculus. The residual is orthogonal to both columns of : and . For comparison, the obvious guess satisfies two equations exactly but has , of length . Spreading the error over all three equations does better than concentrating it in one.     A Second Example   Find the least-squares solution of for and .    Here and . Row reducing, so . The residual is of length , and it is orthogonal to both columns of : and .     The Closest Point Is a Projection  Step 2 and Step 3 say that is the vector in closest to , and that is orthogonal to . In the language of , is the orthogonal projection of onto ( ), the residual is ( ), and the least-squares error is . Since by , the matrix is the projection matrix onto . This formula needs only a basis of the subspace in the columns of , not an orthogonal one. In it gives     When the Columns Are Dependent  The normal equations are consistent for every matrix , and their solutions are exactly the least-squares solutions of . Here is the argument, for readers of . The projection of onto ( ) lies in , so for some ; and is in , so solves the normal equations. The arguments of Steps 2 and 3 of the proof of apply to any solution of the normal equations and never use independence, so every solution of the normal equations is a least-squares solution. Equality in holds exactly when . So when the columns are dependent there are infinitely many least-squares solutions, differing by vectors of , but they all give the same closest point .    Dependent Columns in   Find all least-squares solutions of for and explain the answer geometrically.    The columns are , , and , so they are dependent and does not apply. The normal equations still work: and row reducing, With free, the least-squares solutions are infinitely many of them. The direction spans , since . Two of the solutions are ( ) and ( ). Every one of them gives the same closest point and the same residual:    The output space. The three columns lie in one plane, and is that plane ( ). It is the same plane as in , whose matrix had the columns and , so the closest point to is the same point . The closest point depends only on the plane, not on which vectors are used to span it, and it is unique. What is no longer unique is the recipe for reaching it: since , the closest point is a combination of the three columns in infinitely many ways, for instance or .   The input space. Each recipe is a least-squares solution, and together they form the line through parallel to ( ). This is the familiar picture of : the least-squares solutions are the solutions of the consistent system , a particular solution plus the solutions of the homogeneous system.     The output space of . The three columns , , all lie in the plane . The closest point to is the foot of the perpendicular from to the plane, however it is written in terms of the columns. In the web version the picture can be rotated.    Coordinate axes y 1, y 2, y 3 and a shaded plane through the origin, labelled Col A. Three mustard arrows a 1, a 2, a 3 run from the origin inside the plane, to the points 1, 0, 1 and 0, 1, 1 and 1, 1, 2; a 3 is the longest. A dark arrow b runs to the point 1, 1, 0, outside the plane. An olive arrow A x star runs inside the plane to the point one third, one third, two thirds, and a wine arrow, the residual, runs from its tip to the tip of b, with a small square marking its right angle with the plane.       The input space of . The least-squares solutions form a line (wine) parallel to the line (dashed), through . The marked points are and , two of the solutions. In the web version the picture can be rotated.    Coordinate axes x 1, x 2, x 3. A dashed mustard line through the origin, labelled Nul A, with a mustard arrow d along it from the origin to the point negative 1, negative 1, 1. A thick wine line parallel to it, labelled x star equals p plus t d, passes through two marked wine points: p, at one third, one third, 0 in the x 1 x 2 plane, and the point 0, 0, one third on the x 3 axis.         Least Squares via the Factorization  This subsection uses . Suppose has independent columns and as in . Substituting into the normal equations and using ( ), so the normal equations read . Since is invertible ( ) it can be cancelled: This is an upper triangular system, solved by back substitution with no matrix inverse in sight.  The same substitution simplifies the projection matrix of . Since , and the inverse of a product is the product of the inverses in the reverse order ( ), Using also and , So the two formulas for the projection matrix onto agree: in , built from the columns of (any basis of ), and in , built from the columns of (an orthonormal basis of the same subspace).   The Two Routes Compared   Find the least-squares solution of for the matrix of and .     By . From , Back substitution in : the second equation gives , and then gives .   By the normal equations.  Subtracting the first equation from the second gives , so again .     True or False? Orthonormal Columns   Each statement is about an matrix and a vector in . Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     If the columns of are orthonormal, then with and .    True. is a factorization of the kind in : has orthonormal columns, and is upper triangular with positive diagonal entries. Gram Schmidt leaves orthonormal vectors unchanged, so this is the factorization it produces.      If the columns of are orthonormal, then the least-squares solution of is .    True. With and , the system reads . The entries of are the dot products of with the columns, and is the projection formula in disguise.      If the columns of are orthogonal and nonzero, then the least-squares solution of is .    False. Then is diagonal, with the numbers on its diagonal, so the normal equations give . For example, the single column and give , since is the column itself, while . The columns must also be unit vectors.      If the columns of are orthonormal, then for every in .    False. is the projection of onto , and it equals only when is in . For example, the single column and give . It is that equals .        Fitting a Line to Data  Suppose an experiment produces data points , and we expect to depend on through a straight line . If the points lay exactly on a line, the unknown coefficients would satisfy all equations that is, with Real data never lie exactly on a line, so this system is inconsistent, and we take its least-squares solution. As in polynomial interpolation ( ), the unknowns are the coefficients; the and are known numbers. The matrix is called the design matrix .  What does best mean here? The th entry of is , the vertical gap between the th data point and the line. So the least-squares line is the one that minimizes the sum of the squares of the vertical gaps. The two columns of are linearly independent as soon as two of the are different, so applies and the best line is unique. Multiplying out and , the normal equations are    A Line Through Four Points   Find the least-squares line for the data , , , .    Here , , , , and . The normal equations are with solution , . The least-squares line is ( ). Its values at are , so the residual vector is and The residual is orthogonal to both columns of . Orthogonality to the column of ones says the residuals add up to zero: . Orthogonality to the column of -values says .     The least-squares line for four data points. The wine segments are the residuals; the line minimizes the sum of their squares.   Four data points, the least-squares line, and the short vertical residual segments between them.                                    A real data set.  lists the annual mean concentration of carbon dioxide in the atmosphere, in parts per million, measured at the Mauna Loa Observatory in Hawaii. NOAA Global Monitoring Laboratory, Trends in Atmospheric Carbon Dioxide , Mauna Loa annual mean data, .    Annual mean at Mauna Loa (ppm)     Year ppm Year ppm   2014 398.81 2019 411.65  2015 401.01 2020 414.21  2016 404.41 2021 416.41  2017 406.76 2022 418.53  2018 408.72 2023 421.08    Let be the number of years since 2014, so . The cell below builds the design matrix, solves the normal equations, and plots the line through the data.   The normal equations are and the result is The slope has a meaning: over this decade the concentration rose by about parts per million per year. The least-squares error is , and no single year is off the line by more than ppm, on measurements of about ( ). The residual vector is the part of the data that the line does not explain, and its length is a single number measuring how well the line fits. In the language of it is .   Annual mean at Mauna Loa, 2014 2023, with the least-squares line . Here is the number of years since 2014 and is the concentration in parts per million.   Ten yearly carbon dioxide measurements rising almost exactly along the least-squares line.                                     Beyond Lines: Fitting Curves and Surfaces  Nothing in the previous subsection used the fact that the model was a line. What mattered was that the model is linear in its unknown coefficients . Any model of the form with known functions and unknown coefficients, leads to a least-squares problem . Only the design matrix changes: its th column lists the values . The functions may be as nonlinear as we like.   Fitting a Parabola   Fit to the data , , , , .    The design matrix has columns : and The middle equation gives at once, and the other two, and , give and . The least-squares parabola is with . The best line for the same data is , with squared error . The data bend, and the parabola can follow them ( ).     The least-squares parabola of , with the least-squares line for the same data dashed.   Five data points that bend upward, the least-squares parabola through them, and the flat dashed least-squares line.     f(t) = 3\/35 + t\/5 + 6*t^2\/7  g(t) = 9\/5 + t\/5                               Sample monthly mean temperatures     ( C) ( C)   0 10 6 23  1 11 7 23  2 13 8 21  3 15 9 18  4 18 10 13  5 21 11 10     A Periodic Model    gives sample monthly mean temperatures, in degrees Celsius, for a town with mild winters; is January and is December. Temperatures repeat every twelve months, so a line is the wrong model. Fit instead     The design matrix is , with columns , , . A pleasant surprise is waiting in the normal equations: The three columns of are mutually orthogonal, so the normal equations decouple and each coefficient is a single dot product divided by a squared length: The constant term is the average of the data. The fitted curve is shown in . Readers of will recognize the formula for the coefficients: they are the weights in the projection formula , with the columns of as the orthogonal basis of .     The periodic fit of : the twelve monthly temperatures and the least-squares curve . Here is the month ( for January) and the temperature in degrees Celsius.   Twelve monthly temperatures and the smooth least-squares wave through them, low in winter and high in summer.     h(t) = 49\/3 - 6.5698*cos(pi*t\/6) - 1.0164*sin(pi*t\/6)                                 The same method fits a function of several variables. To model as from measurements , use a design matrix with columns ; the least-squares solution is then the best-fitting plane.   Least squares and interpolation.  fitted a polynomial of degree exactly through data points ( ). That is the special case in which the design matrix is square and invertible: the system is consistent, the least-squares solution is the ordinary solution, and the error is zero. Least squares takes over when the model has fewer coefficients than there are data points.   A caution about overfitting. A smaller error is not the same as a better model. Adding coefficients to a model never increases the least-squares error, and with as many coefficients as data points the error reaches zero. showed what that can cost . The degree-nine polynomial through the ten measurements there passes through every point, and one step beyond the data it predicts , although every measurement lies between and . The least-squares line for the same ten points, , misses every point and predicts about at . A model with fewer coefficients than data points cannot chase every wobble in the measurements, and that restraint is what makes its predictions believable.     Practice: Least Squares    Three measurements of the same quantity give , , . Write this as a system with one unknown and find its least-squares solution.     , so and . The least-squares solution is the average, .      Find the least-squares line for the data , , .     and , so .      Find the least-squares line for the data , , , and check that the residuals add up to zero.     gives . The residuals are , , , and they add up to zero.     "
},
{
  "id": "def-least-squares-solution",
  "level": "2",
  "url": "sec-least-squares.html#def-least-squares-solution",
  "type": "Definition",
  "number": "10.101",
  "title": "Least-Squares Solution.",
  "body": " Least-Squares Solution   Let be an matrix and a vector in . A least-squares solution of is a vector in such that for every in . The vector is the residual , and its length is the least-squares error .   "
},
{
  "id": "eg-least-squares-calculus",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-calculus",
  "type": "Example",
  "number": "10.102",
  "title": "The Closest Point by Calculus.",
  "body": " The Closest Point by Calculus   Graph the three equations of the system as lines in the -plane. Then use calculus to find the point that makes the sum of the squared errors as small as possible.    Each equation is a line ( ). The lines and meet at , which is not on the third line . The three lines bound a triangle with corners , , , and no point lies on all three: that is the inconsistency, in a picture.  The sum of the squared errors is Its partial derivatives are Setting both equal to zero and dividing by gives whose only solution is . The second partial derivatives are and , so with . By the second derivative test this critical point is a minimum, and since is a quadratic whose graph is a bowl opening upward, it is the absolute minimum. The smallest value is so the smallest possible error is .  The point sits inside the triangle, on its line of symmetry . The first two terms of are the squared distances from to the lines and . The distance to the third line is , so the third term is twice its square: the error in an equation is not quite the distance to its line, and here the third line counts double. Closest means closest in the sense of the errors in the equations as they are written.   "
},
{
  "id": "fig-least-squares-three-lines",
  "level": "2",
  "url": "sec-least-squares.html#fig-least-squares-three-lines",
  "type": "Figure",
  "number": "10.103",
  "title": "",
  "body": " The three equations of the system as lines in the -plane. They bound the shaded triangle, and no point lies on all three. The point makes the sum of the squared errors smallest; the dashed segments are its perpendiculars to the three lines.   Three lines forming a triangle, with the least-squares point inside it and dashed perpendiculars to the three lines.            x_1 = 1     x_2 = 1     x_1 + x_2 = 0          \\vec{x}_*                  "
},
{
  "id": "fig-least-squares-geometry",
  "level": "2",
  "url": "sec-least-squares.html#fig-least-squares-geometry",
  "type": "Figure",
  "number": "10.104",
  "title": "",
  "body": " The least-squares problem. Every lies in the plane , and does not. The closest point is the one whose residual is orthogonal to the plane; any other is farther from , as the dashed segment shows. In the web version the picture can be rotated.    A shaded plane, labelled Col A, seen from above at an angle, with the origin marked in it. A dark arrow b rises from the origin to a point above the plane. An olive arrow A x star runs from the origin, inside the plane, to the point directly below the tip of b. A wine arrow, the residual b minus A x star, rises from there straight up to the tip of b, and a small square marks its right angle with the plane. A mustard dot A x marks another point of the plane, nearer the front, and a dashed grey segment joins it to the tip of b; this segment is longer than the residual.     "
},
{
  "id": "def-normal-equations",
  "level": "2",
  "url": "sec-least-squares.html#def-normal-equations",
  "type": "Definition",
  "number": "10.105",
  "title": "Normal Equations.",
  "body": " Normal Equations   The normal equations for are the system    "
},
{
  "id": "thm-least-squares-independent",
  "level": "2",
  "url": "sec-least-squares.html#thm-least-squares-independent",
  "type": "Theorem",
  "number": "10.106",
  "title": "Least Squares with Independent Columns.",
  "body": " Least Squares with Independent Columns   Let be an matrix with linearly independent columns. Then is invertible, and for every in the system has exactly one least-squares solution, namely the solution of the normal equations :     The proof has three steps.   Step 1: is invertible. Suppose . Then, by and , so , and therefore because the columns of are linearly independent ( ). So the homogeneous system has only the trivial solution, and the square matrix is invertible by the equivalence of conditions (1) and (2) of .   Step 2: the residual is orthogonal to . Let . Then , that is, , so by the residual is orthogonal to every vector of the form .   Step 3: nothing does better. Let be any vector in , and write By Step 2 the two pieces on the right are orthogonal, so the Pythagorean theorem ( ) gives and therefore, since lengths are not negative, So is a least-squares solution. Equality holds only when , which by independence of the columns means . So it is the only one.   "
},
{
  "id": "rem-least-squares-proof-ingredients",
  "level": "2",
  "url": "sec-least-squares.html#rem-least-squares-proof-ingredients",
  "type": "Remark",
  "number": "10.107",
  "title": "What the Proof Used.",
  "body": " What the Proof Used  Notice what the proof used: the dot product, the Pythagorean theorem ( ), and the single fact ( ). The picture of was a guide, but every step is algebra, valid in any dimension.  "
},
{
  "id": "eg-least-squares-normal-equations",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-normal-equations",
  "type": "Example",
  "number": "10.108",
  "title": "Solving the Normal Equations.",
  "body": " Solving the Normal Equations   Find the least-squares solution of the system at the start of this section, and compare it with the answer of .    Here so The normal equations , have the solution , the same point that calculus found in . That is no coincidence: the normal equations are exactly the equations that calculus produced there, and divided by . In general the gradient of is , so setting the gradient equal to zero gives the normal equations.  Then and , the smallest error found by calculus. The residual is orthogonal to both columns of : and . For comparison, the obvious guess satisfies two equations exactly but has , of length . Spreading the error over all three equations does better than concentrating it in one.   "
},
{
  "id": "eg-least-squares-second",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-second",
  "type": "Example",
  "number": "10.109",
  "title": "A Second Example.",
  "body": " A Second Example   Find the least-squares solution of for and .    Here and . Row reducing, so . The residual is of length , and it is orthogonal to both columns of : and .   "
},
{
  "id": "rem-closest-point-projection",
  "level": "2",
  "url": "sec-least-squares.html#rem-closest-point-projection",
  "type": "Remark",
  "number": "10.110",
  "title": "The Closest Point Is a Projection.",
  "body": " The Closest Point Is a Projection  Step 2 and Step 3 say that is the vector in closest to , and that is orthogonal to . In the language of , is the orthogonal projection of onto ( ), the residual is ( ), and the least-squares error is . Since by , the matrix is the projection matrix onto . This formula needs only a basis of the subspace in the columns of , not an orthogonal one. In it gives   "
},
{
  "id": "rem-least-squares-dependent-columns",
  "level": "2",
  "url": "sec-least-squares.html#rem-least-squares-dependent-columns",
  "type": "Remark",
  "number": "10.111",
  "title": "When the Columns Are Dependent.",
  "body": " When the Columns Are Dependent  The normal equations are consistent for every matrix , and their solutions are exactly the least-squares solutions of . Here is the argument, for readers of . The projection of onto ( ) lies in , so for some ; and is in , so solves the normal equations. The arguments of Steps 2 and 3 of the proof of apply to any solution of the normal equations and never use independence, so every solution of the normal equations is a least-squares solution. Equality in holds exactly when . So when the columns are dependent there are infinitely many least-squares solutions, differing by vectors of , but they all give the same closest point .  "
},
{
  "id": "eg-least-squares-dependent-columns",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-dependent-columns",
  "type": "Example",
  "number": "10.112",
  "title": "Dependent Columns in <span class=\"process-math\">\\(\\R^3\\)<\/span>.",
  "body": " Dependent Columns in   Find all least-squares solutions of for and explain the answer geometrically.    The columns are , , and , so they are dependent and does not apply. The normal equations still work: and row reducing, With free, the least-squares solutions are infinitely many of them. The direction spans , since . Two of the solutions are ( ) and ( ). Every one of them gives the same closest point and the same residual:    The output space. The three columns lie in one plane, and is that plane ( ). It is the same plane as in , whose matrix had the columns and , so the closest point to is the same point . The closest point depends only on the plane, not on which vectors are used to span it, and it is unique. What is no longer unique is the recipe for reaching it: since , the closest point is a combination of the three columns in infinitely many ways, for instance or .   The input space. Each recipe is a least-squares solution, and together they form the line through parallel to ( ). This is the familiar picture of : the least-squares solutions are the solutions of the consistent system , a particular solution plus the solutions of the homogeneous system.   "
},
{
  "id": "fig-least-squares-dependent-output",
  "level": "2",
  "url": "sec-least-squares.html#fig-least-squares-dependent-output",
  "type": "Figure",
  "number": "10.113",
  "title": "",
  "body": " The output space of . The three columns , , all lie in the plane . The closest point to is the foot of the perpendicular from to the plane, however it is written in terms of the columns. In the web version the picture can be rotated.    Coordinate axes y 1, y 2, y 3 and a shaded plane through the origin, labelled Col A. Three mustard arrows a 1, a 2, a 3 run from the origin inside the plane, to the points 1, 0, 1 and 0, 1, 1 and 1, 1, 2; a 3 is the longest. A dark arrow b runs to the point 1, 1, 0, outside the plane. An olive arrow A x star runs inside the plane to the point one third, one third, two thirds, and a wine arrow, the residual, runs from its tip to the tip of b, with a small square marking its right angle with the plane.     "
},
{
  "id": "fig-least-squares-dependent-input",
  "level": "2",
  "url": "sec-least-squares.html#fig-least-squares-dependent-input",
  "type": "Figure",
  "number": "10.114",
  "title": "",
  "body": " The input space of . The least-squares solutions form a line (wine) parallel to the line (dashed), through . The marked points are and , two of the solutions. In the web version the picture can be rotated.    Coordinate axes x 1, x 2, x 3. A dashed mustard line through the origin, labelled Nul A, with a mustard arrow d along it from the origin to the point negative 1, negative 1, 1. A thick wine line parallel to it, labelled x star equals p plus t d, passes through two marked wine points: p, at one third, one third, 0 in the x 1 x 2 plane, and the point 0, 0, one third on the x 3 axis.     "
},
{
  "id": "eg-least-squares-two-routes",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-two-routes",
  "type": "Example",
  "number": "10.115",
  "title": "The Two Routes Compared.",
  "body": " The Two Routes Compared   Find the least-squares solution of for the matrix of and .     By . From , Back substitution in : the second equation gives , and then gives .   By the normal equations.  Subtracting the first equation from the second gives , so again .   "
},
{
  "id": "eg-least-squares-orthonormal-true-false",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-orthonormal-true-false",
  "type": "Example",
  "number": "10.116",
  "title": "True or False? Orthonormal Columns.",
  "body": " True or False? Orthonormal Columns   Each statement is about an matrix and a vector in . Choose True or False for each statement, then select Check Me to see feedback. You can change your answer and check again.     If the columns of are orthonormal, then with and .    True. is a factorization of the kind in : has orthonormal columns, and is upper triangular with positive diagonal entries. Gram Schmidt leaves orthonormal vectors unchanged, so this is the factorization it produces.      If the columns of are orthonormal, then the least-squares solution of is .    True. With and , the system reads . The entries of are the dot products of with the columns, and is the projection formula in disguise.      If the columns of are orthogonal and nonzero, then the least-squares solution of is .    False. Then is diagonal, with the numbers on its diagonal, so the normal equations give . For example, the single column and give , since is the column itself, while . The columns must also be unit vectors.      If the columns of are orthonormal, then for every in .    False. is the projection of onto , and it equals only when is in . For example, the single column and give . It is that equals .    "
},
{
  "id": "p-ls-line-setup",
  "level": "2",
  "url": "sec-least-squares.html#p-ls-line-setup",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "design matrix "
},
{
  "id": "eg-least-squares-line-four-points",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-line-four-points",
  "type": "Example",
  "number": "10.117",
  "title": "A Line Through Four Points.",
  "body": " A Line Through Four Points   Find the least-squares line for the data , , , .    Here , , , , and . The normal equations are with solution , . The least-squares line is ( ). Its values at are , so the residual vector is and The residual is orthogonal to both columns of . Orthogonality to the column of ones says the residuals add up to zero: . Orthogonality to the column of -values says .   "
},
{
  "id": "fig-least-squares-line-four-points",
  "level": "2",
  "url": "sec-least-squares.html#fig-least-squares-line-four-points",
  "type": "Figure",
  "number": "10.118",
  "title": "",
  "body": " The least-squares line for four data points. The wine segments are the residuals; the line minimizes the sum of their squares.   Four data points, the least-squares line, and the short vertical residual segments between them.                                  "
},
{
  "id": "tab-co2-mauna-loa",
  "level": "2",
  "url": "sec-least-squares.html#tab-co2-mauna-loa",
  "type": "Table",
  "number": "10.119",
  "title": "Annual mean <span class=\"process-math\">\\(\\mathrm{CO_2}\\)<\/span> at Mauna Loa (ppm)",
  "body": " Annual mean at Mauna Loa (ppm)     Year ppm Year ppm   2014 398.81 2019 411.65  2015 401.01 2020 414.21  2016 404.41 2021 416.41  2017 406.76 2022 418.53  2018 408.72 2023 421.08   "
},
{
  "id": "fig-least-squares-co2",
  "level": "2",
  "url": "sec-least-squares.html#fig-least-squares-co2",
  "type": "Figure",
  "number": "10.120",
  "title": "",
  "body": " Annual mean at Mauna Loa, 2014 2023, with the least-squares line . Here is the number of years since 2014 and is the concentration in parts per million.   Ten yearly carbon dioxide measurements rising almost exactly along the least-squares line.                                 "
},
{
  "id": "eg-least-squares-parabola",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-parabola",
  "type": "Example",
  "number": "10.121",
  "title": "Fitting a Parabola.",
  "body": " Fitting a Parabola   Fit to the data , , , , .    The design matrix has columns : and The middle equation gives at once, and the other two, and , give and . The least-squares parabola is with . The best line for the same data is , with squared error . The data bend, and the parabola can follow them ( ).   "
},
{
  "id": "fig-least-squares-parabola",
  "level": "2",
  "url": "sec-least-squares.html#fig-least-squares-parabola",
  "type": "Figure",
  "number": "10.122",
  "title": "",
  "body": " The least-squares parabola of , with the least-squares line for the same data dashed.   Five data points that bend upward, the least-squares parabola through them, and the flat dashed least-squares line.     f(t) = 3\/35 + t\/5 + 6*t^2\/7  g(t) = 9\/5 + t\/5                             "
},
{
  "id": "tab-monthly-temperatures",
  "level": "2",
  "url": "sec-least-squares.html#tab-monthly-temperatures",
  "type": "Table",
  "number": "10.123",
  "title": "Sample monthly mean temperatures",
  "body": " Sample monthly mean temperatures     ( C) ( C)   0 10 6 23  1 11 7 23  2 13 8 21  3 15 9 18  4 18 10 13  5 21 11 10   "
},
{
  "id": "eg-least-squares-periodic",
  "level": "2",
  "url": "sec-least-squares.html#eg-least-squares-periodic",
  "type": "Example",
  "number": "10.124",
  "title": "A Periodic Model.",
  "body": " A Periodic Model    gives sample monthly mean temperatures, in degrees Celsius, for a town with mild winters; is January and is December. Temperatures repeat every twelve months, so a line is the wrong model. Fit instead     The design matrix is , with columns , , . A pleasant surprise is waiting in the normal equations: The three columns of are mutually orthogonal, so the normal equations decouple and each coefficient is a single dot product divided by a squared length: The constant term is the average of the data. The fitted curve is shown in . Readers of will recognize the formula for the coefficients: they are the weights in the projection formula , with the columns of as the orthogonal basis of .   "
},
{
  "id": "fig-least-squares-periodic",
  "level": "2",
  "url": "sec-least-squares.html#fig-least-squares-periodic",
  "type": "Figure",
  "number": "10.125",
  "title": "",
  "body": " The periodic fit of : the twelve monthly temperatures and the least-squares curve . Here is the month ( for January) and the temperature in degrees Celsius.   Twelve monthly temperatures and the smooth least-squares wave through them, low in winter and high in summer.     h(t) = 49\/3 - 6.5698*cos(pi*t\/6) - 1.0164*sin(pi*t\/6)                                "
},
{
  "id": "exer-least-squares-average",
  "level": "2",
  "url": "sec-least-squares.html#exer-least-squares-average",
  "type": "Exercise",
  "number": "10.5.6.1",
  "title": "",
  "body": "  Three measurements of the same quantity give , , . Write this as a system with one unknown and find its least-squares solution.     , so and . The least-squares solution is the average, .   "
},
{
  "id": "exer-least-squares-line-three",
  "level": "2",
  "url": "sec-least-squares.html#exer-least-squares-line-three",
  "type": "Exercise",
  "number": "10.5.6.2",
  "title": "",
  "body": "  Find the least-squares line for the data , , .     and , so .   "
},
{
  "id": "exer-least-squares-residuals",
  "level": "2",
  "url": "sec-least-squares.html#exer-least-squares-residuals",
  "type": "Exercise",
  "number": "10.5.6.3",
  "title": "",
  "body": "  Find the least-squares line for the data , , , and check that the residuals add up to zero.     gives . The residuals are , , , and they add up to zero.   "
},
{
  "id": "sec-orthogonality-applications",
  "level": "1",
  "url": "sec-orthogonality-applications.html",
  "type": "Section",
  "number": "10.6",
  "title": "Further Applications of Orthogonality",
  "body": " Further Applications of Orthogonality   The chapter ends with three short applications in the spirit of the image chapters of the book. Each one takes a single idea from the chapter projection, orthonormal bases, or orthogonal matrices and shows it doing real work.    Projection and the Nearest Picture  Returns to the image-recognition setting of , where a picture was split into and relative to a single weight picture , and upgrades the single direction to a subspace spanned by several reference pictures. The projection formula then produces the closest combination of references to a new photograph, and measures how far the photograph is from anything the references can explain. Gram Schmidt on the references turns this into a computation with a handful of dot products.    Orthogonal Matrices as Rigid Motions  Shows that the linear transformations of preserving all distances are exactly those given by orthogonal matrices, so that rotations and reflections in every dimension are described by the single equation . Works out the rotation matrices of about the coordinate axes, uses to separate rotations from reflections, and illustrates with a short Sage animation of a rotating object whose shape never distorts.    A Preview: Symmetric Matrices Have Orthogonal Eigenvectors  Uses the identity to prove that eigenvectors of a symmetric matrix belonging to distinct eigenvalues are orthogonal, and states without proof that every symmetric matrix can be written as with orthogonal and diagonal. This is the point where orthogonality meets the eigenvalue theory of , and it is the foundation of the singular value decomposition and of principal component analysis, which are left for a later course.   "
}
]

var ptx_lunr_idx = lunr(function () {
  this.ref('id')
  this.field('title')
  this.field('body')
  this.metadataWhitelist = ['position']

  ptx_lunr_docs.forEach(function (doc) {
    this.add(doc)
  }, this)
})
