var ptx_lunr_search_style = "textbook";
var ptx_lunr_docs = [
{
  "id": "proj-counting-walks",
  "level": "1",
  "url": "proj-counting-walks.html",
  "type": "Section",
  "number": "1",
  "title": "Counting Walks in a Social Network",
  "body": " Counting Walks in a Social Network  Counting Walks   A social network is a record of who knows whom, and that record is a matrix. In this project you use the powers of one matrix to find close groups of friends, suggest new friends, measure how far apart people are, and predict how a real club broke in two.    Print this project (PDF)     How Your Group Works  You need Section 4.2 (matrix multiplication) for every part, Section 4.4 (the inverse) for Part D, and Section 4.3 (the transpose) for Part E.     Start Together (10 minutes). Everyone reads Networks as Matrices and The Karate Club, and then does the warm-up.   Lead one part (35 minutes). Each member leads one of Parts A to E. You can all work at the same time: no part waits for another.   Check another part (5 minutes). Swap parts. Redo one step, run the Sage cells, and ask about anything you could not explain yourself. Then initial the part.   Finish Together (10 minutes). Put the parts together and predict how the club split.    Print the packet and write your answers in it. Use this page for reading and for Sage. If you use a screen reader, read the project here; the PDF is a print copy only.  The project is worth 30 points: 2 for Start Together, 5 for each part, and 3 for Finish Together. In each part, 3 points are for correct work with reasons (for the part as a whole, not question by question), 1 is for the line you typed in Sage and what it returned, and 1 is for saying in words what a result means. The whole group gets one mark.    Networks as Matrices  Number the people in a network . The adjacency matrix of the network is the matrix with and . Friendship is mutual, so ; that is, .  A walk of length from to takes steps, each from a person to one of their friends, starting at and ending at . People may repeat: is a walk of length from person back to person .   Counting Walks   For every , the -entry of is the number of walks of length from to .    Here is the reason for . The -entry of is The term is when is a walk, and otherwise. So the sum counts the walks of length from to . Part E finishes the proof for every .    The Karate Club  From 1970 to 1972 the anthropologist Wayne Zachary studied a university karate club . He recorded which of its members spent time together outside the club: friendships in all. Meanwhile a dispute over the price of lessons grew between the instructor, whom Zachary calls Mr. Hi (member ), and the club president, John A. (member ). In the end the club split in two.   Zachary's karate club: members and friendships. Member is Mr. Hi and member is John A.                                                                                        1  2  3  4  5  6  7  8  9  10  11  12  13  14  15  16  17  18  19  20  21  22  23  24  25  26  27  28  29  30  31  32  33  34                                                   Run Cell 1 before any other cell. If you reload the page, what you typed is gone and Cell 1 has to be run again, so copy your Sage lines into the packet as you go.     Start Together  Four people have the friendships , , and .   Four people and their four friendships.              1  2  3  4                           Write down the adjacency matrix and compute by hand.    What do the diagonal entries of tell you about each person?    Persons and are not friends. What does tell you about them?      Part A: Friends and Triangles  Who has the most friends, and whose friends also know each other?    Let be the vector in whose entries are all . Explain why entry of is the number of friends of member . Then complete Cell A1: which three members have the most friends, and how many does each have?      Show that in any friendship network, is the number of friends of person . (Use and .)     A triangle is a set of three people who are all friends with one another. The trace of a square matrix , written , is the sum of its diagonal entries. Explain why the number of triangles in a friendship network is . Then complete Cell A2: how many triangles does the karate club have?      Member belongs to triangles. A person with friends can belong to at most triangles, one for each pair of friends. Member has friends and member has . For each of them, find the number of triangles and the fraction of the maximum.    In words: what do the two fractions say about the place each of these members has in the club?      Part B: Friend Suggestions  Social media sites suggest people you may know. The simplest rule: suggest to person the people who are not yet friends of and have the largest .    Explain why, for two different people and , the entry is the number of friends they have in common.    Mr. Hi (member ) and John A. (member ) were not friends. How many friends did they have in common? Complete Cell B1, and then name these friends.      Member has three friends. Run Cell B2. Whom does the rule suggest first? Explain the tie at the top of the list.       Your choice. Pick another member with at least three friends and change the 25 in Cell B2 to that number. Which member did you pick, and whom does the rule suggest first? If there is a tie, choose one. Check the score by hand: name the friends they have in common, using the picture of the club .    Complete Cell B3. Which two members have the most friends in common without being friends, and how many do they share?      In words: would you trust this rule? Name one thing about real friendships that it does not see.      Part C: Degrees of Separation  The distance from to is the length of the shortest walk from to . The distance from a person to themselves is .    Show that . Use this to explain why the -entry of is positive exactly when the distance from to is at most .    In the same way, the -entry of is positive exactly when the distance is at most . Let be the number of zero entries of . Complete Cell C1 and record . The largest distance between two members is the diameter of the network. What is the diameter of the karate club, and how do you know?       How many pairs of members are at the largest distance? Choose the right in Cell C2 to list them. One member is in every pair. Find that member in the picture of the club and say what is special about their place in the club.     Let , the number of ordered pairs of different members. Then counts the ordered pairs at distance greater than . Explain why the average distance between two different members is and compute it. (How many of count a pair at distance ?)    In 2011 Facebook had about million people, and the average distance between two of them was  . That network was about million times as large as the karate club. In words: what does the comparison with your answer to (d) suggest about how distance grows with size?      Part D: Influence  Counting friends treats all friends alike. In 1953 Leo Katz proposed counting walks of every length, with a walk of length multiplied by for a small positive number , so that long connections count less . Let and let , where every entry of is . Entry of is the Katz score of member . The sum has infinitely many terms, and it converges only if is small enough. Question (b) shows that is small enough for the club.    Multiply out to show that for every ,     No member of the club starts more than walks of length . Explain why no member starts more than walks of length . Then take . Explain why no entry of is larger than , and why the even powers therefore have a finite sum. (The odd powers are times , so they have a finite sum too.)     Let in (a) to conclude that . Then complete Cell D1 and list the five members with the highest Katz scores.      Members and have friends each, yet both score higher than members and , who have . Look at who their friends are in the picture of the club . In words: what does the Katz score reward that counting friends does not?    Change to in Cell D1 and run it again. In what order do members , , and come now? Explain why a very small almost ranks the members by their number of friends.      Part E: Followers Instead of Friends  On Instagram, connections run one way. Set if account follows account . Now need not be symmetric. Here is an invented example with four accounts.   An arrow from to means that account follows account .                 1  2  3  4                                 What do the row sums of count? What do the column sums count? Which account has the most followers?    Compute by hand. What does count now?     Compute and by hand, and check all three products in Cell E1. Show from the definition of the matrix product that is the number of accounts that follow both and . What does count?      In words: which of the two matrices in (c) would you use to find people whose tastes are like yours, and why?    The theorem also holds when connections run one way. Finish its proof: assume that it holds for some , and use to show that it holds for . (A walk of length from to is a walk of length from to some , and then one step from to .)      Finish Together: Predict the Split  After the dispute every member had to choose: Mr. Hi's new club, or the old club with John A. Here is a rule that uses nothing but the friendship matrix. Member follows the leader to whom there are more walks of length : Mr. Hi if , and John A. if .     Run Cell F1. Whom does the rule predict for Mr. Hi?    What happened: members , , , , and joined Mr. Hi, and the others stayed with John A. . How many of the predictions are right, and for whom does the rule fail?    Write one paragraph about the club just before it split, for a reader who knows no linear algebra. Use a result from at least two of Parts A to E. End with one thing about the club that a friendship matrix cannot show.      Hand In Your Work    Check that every part has a second member's initials, and that everyone has signed the cover.  Scan all the pages of the packet, in order, into one PDF.  One member uploads the PDF to Gradescope and adds the other members to the submission. Everyone in the group then sees the same mark and the same comments.       Going Further (Not Graded)    In Cell F1, use A2 in place of A3 . The rule gets worse. Look at members and : what do walks of length exactly fail to see? Build a matrix from that repairs this, and test it.   PageRank also ranks by the importance of one's neighbors. For the followers of Part E, how does its matrix differ from , and what plays the part of ?  Stanford's SNAP collection has anonymized Facebook friend lists with people and friendships . Try Parts A to C on them. Which computations become slow?      References  W. W. Zachary, An information flow model for conflict and fission in small groups , Journal of Anthropological Research 33 (1977), no. 4, 452 473.  L. Backstrom, P. Boldi, M. Rosa, J. Ugander and S. Vigna, Four degrees of separation , Proceedings of the ACM Web Science Conference (2012), arXiv:1111.4570 .  L. Katz, A new status index derived from sociometric analysis , Psychometrika 18 (1953), no. 1, 39 43.  J. McAuley and J. Leskovec, Learning to discover social circles in ego networks , NIPS (2012). Data: ego-Facebook .   "
},
{
  "id": "cw-networks-2",
  "level": "2",
  "url": "proj-counting-walks.html#cw-networks-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "adjacency matrix "
},
{
  "id": "cw-networks-3",
  "level": "2",
  "url": "proj-counting-walks.html#cw-networks-3",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "walk of length "
},
{
  "id": "cw-thm-walks",
  "level": "2",
  "url": "proj-counting-walks.html#cw-thm-walks",
  "type": "Theorem",
  "number": "1.1",
  "title": "Counting Walks.",
  "body": " Counting Walks   For every , the -entry of is the number of walks of length from to .   "
},
{
  "id": "cw-fig-karate",
  "level": "2",
  "url": "proj-counting-walks.html#cw-fig-karate",
  "type": "Figure",
  "number": "1.2",
  "title": "",
  "body": " Zachary's karate club: members and friendships. Member is Mr. Hi and member is John A.                                                                                        1  2  3  4  5  6  7  8  9  10  11  12  13  14  15  16  17  18  19  20  21  22  23  24  25  26  27  28  29  30  31  32  33  34                                                 "
},
{
  "id": "cw-fig-four",
  "level": "2",
  "url": "proj-counting-walks.html#cw-fig-four",
  "type": "Figure",
  "number": "1.3",
  "title": "",
  "body": " Four people and their four friendships.              1  2  3  4                        "
},
{
  "id": "cw-q-start",
  "level": "2",
  "url": "proj-counting-walks.html#cw-q-start",
  "type": "Activity",
  "number": "1.4",
  "title": "",
  "body": "  Write down the adjacency matrix and compute by hand.    What do the diagonal entries of tell you about each person?    Persons and are not friends. What does tell you about them?   "
},
{
  "id": "cw-q-a",
  "level": "2",
  "url": "proj-counting-walks.html#cw-q-a",
  "type": "Activity",
  "number": "1.5",
  "title": "",
  "body": "  Let be the vector in whose entries are all . Explain why entry of is the number of friends of member . Then complete Cell A1: which three members have the most friends, and how many does each have?      Show that in any friendship network, is the number of friends of person . (Use and .)     A triangle is a set of three people who are all friends with one another. The trace of a square matrix , written , is the sum of its diagonal entries. Explain why the number of triangles in a friendship network is . Then complete Cell A2: how many triangles does the karate club have?      Member belongs to triangles. A person with friends can belong to at most triangles, one for each pair of friends. Member has friends and member has . For each of them, find the number of triangles and the fraction of the maximum.    In words: what do the two fractions say about the place each of these members has in the club?   "
},
{
  "id": "cw-q-b",
  "level": "2",
  "url": "proj-counting-walks.html#cw-q-b",
  "type": "Activity",
  "number": "1.6",
  "title": "",
  "body": "  Explain why, for two different people and , the entry is the number of friends they have in common.    Mr. Hi (member ) and John A. (member ) were not friends. How many friends did they have in common? Complete Cell B1, and then name these friends.      Member has three friends. Run Cell B2. Whom does the rule suggest first? Explain the tie at the top of the list.       Your choice. Pick another member with at least three friends and change the 25 in Cell B2 to that number. Which member did you pick, and whom does the rule suggest first? If there is a tie, choose one. Check the score by hand: name the friends they have in common, using the picture of the club .    Complete Cell B3. Which two members have the most friends in common without being friends, and how many do they share?      In words: would you trust this rule? Name one thing about real friendships that it does not see.   "
},
{
  "id": "cw-part-c-2",
  "level": "2",
  "url": "proj-counting-walks.html#cw-part-c-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "distance "
},
{
  "id": "cw-q-c",
  "level": "2",
  "url": "proj-counting-walks.html#cw-q-c",
  "type": "Activity",
  "number": "1.7",
  "title": "",
  "body": "  Show that . Use this to explain why the -entry of is positive exactly when the distance from to is at most .    In the same way, the -entry of is positive exactly when the distance is at most . Let be the number of zero entries of . Complete Cell C1 and record . The largest distance between two members is the diameter of the network. What is the diameter of the karate club, and how do you know?       How many pairs of members are at the largest distance? Choose the right in Cell C2 to list them. One member is in every pair. Find that member in the picture of the club and say what is special about their place in the club.     Let , the number of ordered pairs of different members. Then counts the ordered pairs at distance greater than . Explain why the average distance between two different members is and compute it. (How many of count a pair at distance ?)    In 2011 Facebook had about million people, and the average distance between two of them was  . That network was about million times as large as the karate club. In words: what does the comparison with your answer to (d) suggest about how distance grows with size?   "
},
{
  "id": "cw-part-d-2",
  "level": "2",
  "url": "proj-counting-walks.html#cw-part-d-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Katz score "
},
{
  "id": "cw-q-d",
  "level": "2",
  "url": "proj-counting-walks.html#cw-q-d",
  "type": "Activity",
  "number": "1.8",
  "title": "",
  "body": "  Multiply out to show that for every ,     No member of the club starts more than walks of length . Explain why no member starts more than walks of length . Then take . Explain why no entry of is larger than , and why the even powers therefore have a finite sum. (The odd powers are times , so they have a finite sum too.)     Let in (a) to conclude that . Then complete Cell D1 and list the five members with the highest Katz scores.      Members and have friends each, yet both score higher than members and , who have . Look at who their friends are in the picture of the club . In words: what does the Katz score reward that counting friends does not?    Change to in Cell D1 and run it again. In what order do members , , and come now? Explain why a very small almost ranks the members by their number of friends.   "
},
{
  "id": "cw-fig-follow",
  "level": "2",
  "url": "proj-counting-walks.html#cw-fig-follow",
  "type": "Figure",
  "number": "1.9",
  "title": "",
  "body": " An arrow from to means that account follows account .                 1  2  3  4                              "
},
{
  "id": "cw-q-e",
  "level": "2",
  "url": "proj-counting-walks.html#cw-q-e",
  "type": "Activity",
  "number": "1.10",
  "title": "",
  "body": "  What do the row sums of count? What do the column sums count? Which account has the most followers?    Compute by hand. What does count now?     Compute and by hand, and check all three products in Cell E1. Show from the definition of the matrix product that is the number of accounts that follow both and . What does count?      In words: which of the two matrices in (c) would you use to find people whose tastes are like yours, and why?    The theorem also holds when connections run one way. Finish its proof: assume that it holds for some , and use to show that it holds for . (A walk of length from to is a walk of length from to some , and then one step from to .)   "
},
{
  "id": "cw-q-finish",
  "level": "2",
  "url": "proj-counting-walks.html#cw-q-finish",
  "type": "Activity",
  "number": "1.11",
  "title": "",
  "body": "  Run Cell F1. Whom does the rule predict for Mr. Hi?    What happened: members , , , , and joined Mr. Hi, and the others stayed with John A. . How many of the predictions are right, and for whom does the rule fail?    Write one paragraph about the club just before it split, for a reader who knows no linear algebra. Use a result from at least two of Parts A to E. End with one thing about the club that a friendship matrix cannot show.   "
},
{
  "id": "proj-robot-arms",
  "level": "1",
  "url": "proj-robot-arms.html",
  "type": "Section",
  "number": "2",
  "title": "Robot Arms",
  "body": " Robot Arms  Robot Arms   An industrial robot puts small parts in place several times a second. Its motors turn the joints, but what matters is how the hand moves. In this project you translate one into the other with matrices, and you find the poses where a robot gets stuck.    Print this project (PDF)     How Your Group Works  You need Section 3.3 (rotations) and Section 4.2 (matrix multiplication) for every part, Section 5.3 (column space, null space, rank) and Section 6.1 (determinants) for Part C, Section 6.4 (area) for Part D, and Section 4.4 (the inverse) for Part E. From calculus you need only the chain rule.     Start Together (10 minutes). Everyone reads The Arm and How Fast Is the Hand Moving? and then does the warm-up.   Lead one part (35 minutes). Each member leads one of Parts A to E. You can all work at the same time: no part waits for another.   Check another part (5 minutes). Swap parts. Redo one step, run the Sage cells, and ask about anything you could not explain yourself. Then initial the part.   Finish Together (10 minutes). Put the parts together and decide whether the robot can do a customer's job.    Print the packet and write your answers in it. Use this page for reading and for Sage. If you use a screen reader, read the project here; the PDF is a print copy only.  The project is worth 30 points: 2 for Start Together, 5 for each part, and 3 for Finish Together. In each part, 3 points are for correct work with reasons (for the part as a whole, not question by question), 1 is for the line you typed in Sage and what it returned, and 1 is for saying in words what a result means. The whole group gets one mark.    The Arm  The Mitsubishi RH-3CH40 is a small robot for fast work on assembly lines . An upper arm of length mm turns about a fixed shoulder, and a forearm of length mm turns about the elbow. The shoulder angle can range over and the elbow angle over . Each joint turns at up to per second.   The arm seen from above, at and .          x  y     \\ell_1        \\ell_2     \\theta_1     \\theta_2       shoulder  elbow  hand                    Let be the matrix of the rotation by . The position of the hand is with and .    How Fast Is the Hand Moving?  Let the joints turn with angular speeds and , in radians per second, and let . The velocity of the hand is , where This matrix is the Jacobian of the arm. It depends on the pose, that is, on the two angles.   Run Cell 1 before any other cell. If you reload the page, what you typed is gone and Cell 1 has to be run again, so copy your Sage lines into the packet as you go.     Start Together  Everyone works on these three questions.    Use to multiply out the formula for , and obtain the formulas for and .    Differentiate with respect to time, using the chain rule, and obtain the first row of .    Is the map that sends the angles to the position a linear transformation? Justify your answer.      Part A: One Matrix per Link  Robot software combines a rotation and a shift in one matrix. For an angle and a length let     Show that sends to , where .    Compute . Show that its last column is and that its upper-left block is . What does that block tell you about the forearm?     Complete Cell A1 to find the hand when and . Check the result by hand with the formulas for and .      Show that . So the distance from the shoulder to the hand depends only on the elbow.    If the elbow could turn freely, what would be the largest and the smallest distance from the shoulder to the hand? The real elbow stops at . How close to the shoulder can the hand get?    In words: describe the region that the hand can reach. Why does it have a hole in the middle?      Part B: The Jacobian, Column by Column  The columns of have a meaning that you can see on the arm.    Take and then . What do the two columns of say about the motion of the hand?    Let be the position of the elbow. Show that the first column of is and that the second is .    Why does this make sense? In which direction, and how fast, does the hand move when a single joint turns at radian per second?     Find by hand at , . Then find the velocity and the speed of the hand when the shoulder turns at radian per second and the elbow at . Check with Cell B1.      Cell B2 turns each joint by a tiny angle and divides the change in the position of the hand by that angle. Run it and compare with from (d). What does it confirm?     In words: in (d) the speed is exactly times radian per second. What does the forearm do while the joints turn this way?      Part C: Poses Where the Robot Gets Stuck  At most poses the hand can move in every direction. Here you look for the poses where it cannot.    Show that . Why is it reasonable that does not appear?    For which poses is not invertible? These are the singular poses . What does the arm look like, and which of them can the real robot reach?    Write down for this robot at . Find its rank, a basis for and a basis for .     Interpret (c). Which hand velocities are possible at this pose, and which direction is impossible? What does the vector in tell the two motors to do, and what happens to the hand?     Your choice. Keep the arm straight ( ) and choose another multiple of for . Complete Cell C1 to find the two bases. Which space is the same as in (c), and which has changed? Why?      In words: hold your own arm out straight in front of you. Which motion of your hand can your shoulder and elbow not start at that moment? What has the robot lost at a singular pose?      Part D: Fast or Agile?  When the joint speeds range over the square , , the matrix sends the square to a parallelogram of hand velocities.   The parallelogram of hand velocities at three elbow angles. Its sides are the columns of : the velocity of the hand when only the shoulder turns (olive), and when only the elbow turns (wine).                \\theta_2 = 90^\\circ            \\theta_2 = 30^\\circ            \\theta_2 = 5^\\circ                  What is the area of this parallelogram? Use , which Part C proves.    Engineers call the manipulability of the pose . At which elbow angles is it largest, and what is its largest value for this robot?    The data sheet says that the hand reaches mm\/s when both joints move. Convert per second to radians per second, and find the speed of the hand when the arm is straight and both joints turn at full speed in the same direction. Compare.     Complete Cell D1, which lets both joints turn at full speed at five elbow angles. At which angle is the hand fastest, and at which is largest?      The fastest pose is singular. Use the lengths and the directions of the columns of to explain why this is not a coincidence.     Your choice. The same data sheet lists two larger robots, each with a top speed of mm\/s. Choose one and test the claim as in (c): the RH-6CH60 has lengths and mm and joint speeds of and per second; the RH-6CH70 has lengths and mm and joint speeds of and per second.    In words: give one task for which you would want the fast pose, and one for which you would want the agile pose.      Part E: Driving the Hand  In practice we know the velocity we want for the hand, and we must find the joint speeds. When is invertible, .    For this robot at , , write down and find with the formula for the inverse of a matrix. Which joint speeds move the hand at mm\/s in the positive direction? In the positive direction?    For a general pose, every entry of contains the factor . What does this predict about the joint speeds near the straight pose ?    Complete Cell E1. It finds the joint speeds that move the hand straight away from the shoulder at mm\/s, for six elbow angles. At which of them can the real robot do it? Its joints turn at up to per second.       Cell E2 drives the hand along the -axis at a steady mm\/s, from toward the edge of its reach at . Each line shows , the elbow angle, , and the two joint speeds in degrees per second. Describe what happens to the last three. At about which does the elbow first need more than per second?     The simulation stops just short of . Use the matrix at to explain why, at , no choice of joint speeds keeps the hand moving outward.    In words: could better software solve this problem? What can a robot's controller do about it?      Finish Together: Can the Robot Do the Job?  A customer wants the hand to move straight away from the shoulder at mm\/s as it passes a point mm from the shoulder, to drop parts into a tray. The joints turn at up to per second.     Run Cell E2 and then Cell F1. Can the robot do this job? Which number in the table decides it?    Suggest two different changes that would make the job possible, and support one of them with a number.    Write one paragraph to the customer, who is an engineer but has not studied this robot. Use a result from at least two of Parts A to E, and say what the rank of , the space and the number tell her about a pose.      Hand In Your Work    Check that every part has a second member's initials, and that everyone has signed the cover.  Scan all the pages of the packet, in order, into one PDF.  One member uploads the PDF to Gradescope and adds the other members to the submission. Everyone in the group then sees the same mark and the same comments.       Going Further (Not Graded)  A picture you can move. Watch the parallelogram of hand velocities collapse as the elbow angle approaches .   A third joint. Give the arm a third link of length mm with its own angle , like your shoulder, elbow and wrist. Now is a matrix. Why does contain nonzero vectors at every pose? Cell G2 moves the joints in many small steps, always in the direction of a vector in . What happens to the hand? Try it with your own arm, with your hand flat on a table.     References  Mitsubishi Electric, Industrial Robots RH-3CH40\/6CH60\/6CH70 , specification sheet L-VH-03034.  T. Yoshikawa, Manipulability of robotic mechanisms , The International Journal of Robotics Research 4 (1985), no. 2, 3 9.  K. M. Lynch and F. C. Park, Modern Robotics: Mechanics, Planning, and Control , Cambridge University Press, 2017, Chapters 4 to 6. Free preprint at modernrobotics.org .   "
},
{
  "id": "ra-fig-arm",
  "level": "2",
  "url": "proj-robot-arms.html#ra-fig-arm",
  "type": "Figure",
  "number": "2.1",
  "title": "",
  "body": " The arm seen from above, at and .          x  y     \\ell_1        \\ell_2     \\theta_1     \\theta_2       shoulder  elbow  hand                   "
},
{
  "id": "ra-speed-2",
  "level": "2",
  "url": "proj-robot-arms.html#ra-speed-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Jacobian "
},
{
  "id": "ra-q-start",
  "level": "2",
  "url": "proj-robot-arms.html#ra-q-start",
  "type": "Activity",
  "number": "2.2",
  "title": "",
  "body": "  Use to multiply out the formula for , and obtain the formulas for and .    Differentiate with respect to time, using the chain rule, and obtain the first row of .    Is the map that sends the angles to the position a linear transformation? Justify your answer.   "
},
{
  "id": "ra-q-a",
  "level": "2",
  "url": "proj-robot-arms.html#ra-q-a",
  "type": "Activity",
  "number": "2.3",
  "title": "",
  "body": "  Show that sends to , where .    Compute . Show that its last column is and that its upper-left block is . What does that block tell you about the forearm?     Complete Cell A1 to find the hand when and . Check the result by hand with the formulas for and .      Show that . So the distance from the shoulder to the hand depends only on the elbow.    If the elbow could turn freely, what would be the largest and the smallest distance from the shoulder to the hand? The real elbow stops at . How close to the shoulder can the hand get?    In words: describe the region that the hand can reach. Why does it have a hole in the middle?   "
},
{
  "id": "ra-q-b",
  "level": "2",
  "url": "proj-robot-arms.html#ra-q-b",
  "type": "Activity",
  "number": "2.4",
  "title": "",
  "body": "  Take and then . What do the two columns of say about the motion of the hand?    Let be the position of the elbow. Show that the first column of is and that the second is .    Why does this make sense? In which direction, and how fast, does the hand move when a single joint turns at radian per second?     Find by hand at , . Then find the velocity and the speed of the hand when the shoulder turns at radian per second and the elbow at . Check with Cell B1.      Cell B2 turns each joint by a tiny angle and divides the change in the position of the hand by that angle. Run it and compare with from (d). What does it confirm?     In words: in (d) the speed is exactly times radian per second. What does the forearm do while the joints turn this way?   "
},
{
  "id": "ra-q-c",
  "level": "2",
  "url": "proj-robot-arms.html#ra-q-c",
  "type": "Activity",
  "number": "2.5",
  "title": "",
  "body": "  Show that . Why is it reasonable that does not appear?    For which poses is not invertible? These are the singular poses . What does the arm look like, and which of them can the real robot reach?    Write down for this robot at . Find its rank, a basis for and a basis for .     Interpret (c). Which hand velocities are possible at this pose, and which direction is impossible? What does the vector in tell the two motors to do, and what happens to the hand?     Your choice. Keep the arm straight ( ) and choose another multiple of for . Complete Cell C1 to find the two bases. Which space is the same as in (c), and which has changed? Why?      In words: hold your own arm out straight in front of you. Which motion of your hand can your shoulder and elbow not start at that moment? What has the robot lost at a singular pose?   "
},
{
  "id": "ra-fig-poses",
  "level": "2",
  "url": "proj-robot-arms.html#ra-fig-poses",
  "type": "Figure",
  "number": "2.6",
  "title": "",
  "body": " The parallelogram of hand velocities at three elbow angles. Its sides are the columns of : the velocity of the hand when only the shoulder turns (olive), and when only the elbow turns (wine).                \\theta_2 = 90^\\circ            \\theta_2 = 30^\\circ            \\theta_2 = 5^\\circ               "
},
{
  "id": "ra-q-d",
  "level": "2",
  "url": "proj-robot-arms.html#ra-q-d",
  "type": "Activity",
  "number": "2.7",
  "title": "",
  "body": "  What is the area of this parallelogram? Use , which Part C proves.    Engineers call the manipulability of the pose . At which elbow angles is it largest, and what is its largest value for this robot?    The data sheet says that the hand reaches mm\/s when both joints move. Convert per second to radians per second, and find the speed of the hand when the arm is straight and both joints turn at full speed in the same direction. Compare.     Complete Cell D1, which lets both joints turn at full speed at five elbow angles. At which angle is the hand fastest, and at which is largest?      The fastest pose is singular. Use the lengths and the directions of the columns of to explain why this is not a coincidence.     Your choice. The same data sheet lists two larger robots, each with a top speed of mm\/s. Choose one and test the claim as in (c): the RH-6CH60 has lengths and mm and joint speeds of and per second; the RH-6CH70 has lengths and mm and joint speeds of and per second.    In words: give one task for which you would want the fast pose, and one for which you would want the agile pose.   "
},
{
  "id": "ra-q-e",
  "level": "2",
  "url": "proj-robot-arms.html#ra-q-e",
  "type": "Activity",
  "number": "2.8",
  "title": "",
  "body": "  For this robot at , , write down and find with the formula for the inverse of a matrix. Which joint speeds move the hand at mm\/s in the positive direction? In the positive direction?    For a general pose, every entry of contains the factor . What does this predict about the joint speeds near the straight pose ?    Complete Cell E1. It finds the joint speeds that move the hand straight away from the shoulder at mm\/s, for six elbow angles. At which of them can the real robot do it? Its joints turn at up to per second.       Cell E2 drives the hand along the -axis at a steady mm\/s, from toward the edge of its reach at . Each line shows , the elbow angle, , and the two joint speeds in degrees per second. Describe what happens to the last three. At about which does the elbow first need more than per second?     The simulation stops just short of . Use the matrix at to explain why, at , no choice of joint speeds keeps the hand moving outward.    In words: could better software solve this problem? What can a robot's controller do about it?   "
},
{
  "id": "ra-q-finish",
  "level": "2",
  "url": "proj-robot-arms.html#ra-q-finish",
  "type": "Activity",
  "number": "2.9",
  "title": "",
  "body": "  Run Cell E2 and then Cell F1. Can the robot do this job? Which number in the table decides it?    Suggest two different changes that would make the job possible, and support one of them with a number.    Write one paragraph to the customer, who is an engineer but has not studied this robot. Use a result from at least two of Parts A to E, and say what the rank of , the space and the number tell her about a pose.   "
},
{
  "id": "proj-molecular-clocks",
  "level": "1",
  "url": "proj-molecular-clocks.html",
  "type": "Section",
  "number": "3",
  "title": "Molecular Clocks",
  "body": " Molecular Clocks  Molecular Clocks   Each time DNA is copied, a letter may change. The longer ago two species separated, the more their DNA differs, so DNA can be read like a clock. In this project you build that clock from a Markov chain and its eigenvectors, and use it to date when the ancestors of humans and other apes went separate ways.    Print this project (PDF)     How Your Group Works  You need Section 9.1 (Markov chains and steady states) for the warm-up, Section 8.1 and Section 8.2 (eigenvectors and diagonalization) for Parts A, B and E, and Section 4.2 and Section 4.3 (products and the transpose) for Part C. Part D uses arithmetic and Sage.     Start Together (10 minutes). Everyone reads DNA as a Markov Chain and The Clock and then does the warm-up.   Lead one part (35 minutes). Each member leads one of Parts A to E. You can all work at the same time: no part waits for another.   Check another part (5 minutes). Swap parts. Redo one step, run the Sage cells, and ask about anything you could not explain yourself. Then initial the part.   Finish Together (10 minutes). Put the parts together and decide how far the clock can be trusted.    Print the packet and write your answers in it. Use this page for reading and for Sage. If you use a screen reader, read the project here; the PDF is a print copy only.  The project is worth 30 points: 2 for Start Together, 5 for each part, and 3 for Finish Together. In each part, 3 points are for correct work with reasons (for the part as a whole, not question by question), 1 is for the line you typed in Sage and what it returned, and 1 is for saying in words what a result means. The whole group gets one mark.    DNA as a Markov Chain  A DNA sequence is a long word in the letters A, C, G, T. Follow one position, called a site , through time. In the simplest model, due to Jukes and Cantor , the letter at a site changes in each time step to each of the three other letters with the same small probability . With the states in the order A, C, G, T, the transition matrix is     The Clock  Two species that separated long ago differ at a fraction of their sites. But hides part of the story: a site may have changed twice, or changed back. The number of substitutions per site that really happened is estimated by the Jukes Cantor distance  Part C shows where this formula comes from. Since grows in proportion to time, it is the reading on the clock.   How the five apes are related. Time runs from left to right; the picture is not drawn to scale.                       human  chimpanzee  gorilla  orangutan  gibbon     6.5 million years ago       ?  ?  ?                 Our data are sites of mitochondrial DNA from five apes, sequenced in 1982 and used ever since to study how they are related .   Run Cell 1 before any other cell. If you reload the page, what you typed is gone and Cell 1 has to be run again, so copy your Sage lines into the packet as you go.     Start Together  Look at the matrix of the model.    Check that is a stochastic matrix.    Explain why is regular. What do the theorems of Section 9.1 then say about this Markov chain?    Find the steady state. In words: what does it say about a site after a very long time?      Part A: The Eigenvectors of the DNA Matrix  Let , and let be the matrix whose entries are all .    Check that .    Show that for every in .    Deduce that , and that whenever the entries of add up to .     Find a basis for the eigenspace of . What is its dimension? Is diagonalizable? If so, write down and with .     Your choice. Choose a fraction between and . Predict the eigenvalues of and their multiplicities, and then check with Cell A1.      In words: after steps, whatever distinguishes one starting letter from another has been multiplied by . What does the size of say about how fast DNA forgets its past?      Part B: After Many Copies  Let . Part A shows two facts that you may use here: , and whenever the entries of add up to .    Suppose that a site is A today, so the state is . Write . Find and check that its entries add up to .    Find without multiplying any matrices.    Conclude that after steps the site is A with probability and is each other letter with probability . Why does this give every entry of ?     Check the case by hand: find the -entry of directly, and compare.     Your choice. Choose between and and a number of steps . Complete Cell B1, which compares the matrix power with the formula.      What happens to as ? Compare with the steady state from the warm-up.    In words: what can you still learn about a species' past from a site that has been copied for an extremely long time?      Part C: Where the Distance Comes From  Two species X and Y descend from a common ancestor, and each lineage has evolved on its own for steps. Part B shows that has on its diagonal and everywhere else.    We do not know the letter of the ancestor, so we take each letter to have probability . Explain why X has letter and Y has letter with probability     Use to show that this is the -entry of . So comparing two living species is like watching one site for steps.    Conclude that X and Y differ at a site with probability .     Over the steps between X and Y, a site changes times on average. Mutations are rare, so . Use this to obtain . Then treat this as an equation and solve it for .    Complete Cell C1 and record for the five values of .      In words: use the figure and your table to explain why is larger than , and why the gap grows.   The fraction of sites that differ, against the number of substitutions per site that really happened.      f(t) = 3\/4*(1 - exp(-4*t\/3))  g(t) = t      p = \\frac{3}{4}     p = d     p = \\frac{3}{4}\\left(1 - e^{-4d\/3}\\right)                  What would you conclude if two sequences differed at of their sites?      Part D: Reading the Clock  Here are the first sites for three of the species, in groups of ten.  Human AAGCTTCACC GGCGCAGTCA TTCTCATAAT Chimpanzee AAGCTTCACC GGCGCAATTA TCCTCATAAT Gibbon AAGCTTTACA GGTGCAACCG TCCTCATAAT Human CGCCCACGGA CTTACATCCT CATTACTATT Chimpanzee CGCCCACGGA CTTACATCCT CATTATTATT Gibbon CGCCCACGGA CTAACCTCTT CCCTGCTATT    By hand: at how many of these sites do human and chimpanzee differ? Human and gibbon? For each pair find and the distance .    Complete Cell D1, which uses all sites. List the other four species in order of their distance from human. Which is our closest relative?      If the clock ticked at the same rate in every lineage, then human, chimpanzee and gorilla would all be equally far from the orangutan. Are they?     Fossils put the split between the human and the chimpanzee lineages at about million years ago. Their distance built up along two lineages of million years each. Estimate the number of substitutions per site per million years in one lineage.    Estimate when the gorilla lineage split off, using the average of the gorilla's distances to human and to chimpanzee. Do the same for the orangutan (the average of three distances) and the gibbon (the average of four).    In words: what do you have to assume about mutations in order to read times off this table?      Part E: Testing the Model  A and G are chemically similar, and so are C and T. A substitution between similar letters (A with G, or C with T) is a transition . Any other substitution is a transversion .    In the model of Jukes and Cantor, what fraction of all substitutions should be transitions?    Complete Cell E1. What fraction of the differences between human and chimpanzee are transitions? Between orangutan and gibbon? What does this say about the model?      Kimura gave transitions and transversions separate probabilities and . With the order A, G, C, T, his matrix is Show that , , and are eigenvectors of , and find their eigenvalues.      Your choice. Choose two positive fractions and with larger than and . Predict the four eigenvalues and check them with Cell E2.     The vector separates the pair A, G from the pair C, T, while separates A from G. Let be larger than and , as for rare mutations. Which eigenvalue has powers that die out faster, and why? What does that say about which kind of difference is hidden first?    In words: why is the fraction of transitions smaller for orangutan and gibbon than for human and chimpanzee, although the same kind of DNA is compared?      Finish Together: How Good Is the Clock?  A later study of complete mitochondrial genomes, set to the same million years for human and chimpanzee, dated the other three splits at , and million years ago .     Run Cell F1. It prints each date twice, once from and once from . In which direction are our dates off, and does the error grow with age?    Which is closer to the published dates, or ? Use Part C to explain why the correction helps, and Part E to explain why it does not help enough.    Write one paragraph for a visitor of a natural history museum: how can DNA tell us when two species separated, and how far should we trust the dates? Use a result from at least two of Parts A to E.      Hand In Your Work    Check that every part has a second member's initials, and that everyone has signed the cover.  Scan all the pages of the packet, in order, into one PDF.  One member uploads the PDF to Gradescope and adds the other members to the submission. Everyone in the group then sees the same mark and the same comments.       Going Further (Not Graded)  A modern clock. During the COVID-19 pandemic the same idea was used to follow a virus from week to week. Each pair in Cell G1 is one of public SARS-CoV-2 genomes: is the number of days from 26 December 2019 to the sampling date, and is the number of sites, out of , at which the genome differs from the first published one . With least squares (Section 10.5) you can fit the line to these points.   How many substitutions per year does the slope predict? The reference genome of the Omicron variant BA.2, from November 2021 ( ), differs from the first genome at sites. Compare with your line. What does this suggest about a constant rate ?    References  T. H. Jukes and C. R. Cantor, Evolution of protein molecules , in Mammalian Protein Metabolism, vol. 3, Academic Press, 1969, pp. 21 132.  W. M. Brown, E. M. Prager, A. Wang and A. C. Wilson, Mitochondrial DNA sequences of primates: tempo and mode of evolution , Journal of Molecular Evolution 18 (1982), 225 239. Aligned data: file brown.nuc in the PAML examples .  M. Kimura, A simple method for estimating evolutionary rates of base substitutions through comparative studies of nucleotide sequences , Journal of Molecular Evolution 16 (1980), 111 120.  P. Soares et al., Correcting for purifying selection: an improved human mitochondrial molecular clock , American Journal of Human Genetics 84 (2009), 740 759.  Nextstrain SARS-CoV-2 example data set (GenBank sequences), github.com\/nextstrain\/ncov , folder data.  J. H. Tay, A. F. Porter, W. Wirth and S. Duchene, The emergence of SARS-CoV-2 variants of concern is driven by acceleration of the substitution rate , Molecular Biology and Evolution 39 (2022), msac013.   "
},
{
  "id": "mc-chain-2",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-chain-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "site "
},
{
  "id": "mc-clock-2",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-clock-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "Jukes Cantor distance "
},
{
  "id": "mc-fig-tree",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-fig-tree",
  "type": "Figure",
  "number": "3.1",
  "title": "",
  "body": " How the five apes are related. Time runs from left to right; the picture is not drawn to scale.                       human  chimpanzee  gorilla  orangutan  gibbon     6.5 million years ago       ?  ?  ?                "
},
{
  "id": "mc-q-start",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-q-start",
  "type": "Activity",
  "number": "3.2",
  "title": "",
  "body": "  Check that is a stochastic matrix.    Explain why is regular. What do the theorems of Section 9.1 then say about this Markov chain?    Find the steady state. In words: what does it say about a site after a very long time?   "
},
{
  "id": "mc-q-a",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-q-a",
  "type": "Activity",
  "number": "3.3",
  "title": "",
  "body": "  Check that .    Show that for every in .    Deduce that , and that whenever the entries of add up to .     Find a basis for the eigenspace of . What is its dimension? Is diagonalizable? If so, write down and with .     Your choice. Choose a fraction between and . Predict the eigenvalues of and their multiplicities, and then check with Cell A1.      In words: after steps, whatever distinguishes one starting letter from another has been multiplied by . What does the size of say about how fast DNA forgets its past?   "
},
{
  "id": "mc-q-b",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-q-b",
  "type": "Activity",
  "number": "3.4",
  "title": "",
  "body": "  Suppose that a site is A today, so the state is . Write . Find and check that its entries add up to .    Find without multiplying any matrices.    Conclude that after steps the site is A with probability and is each other letter with probability . Why does this give every entry of ?     Check the case by hand: find the -entry of directly, and compare.     Your choice. Choose between and and a number of steps . Complete Cell B1, which compares the matrix power with the formula.      What happens to as ? Compare with the steady state from the warm-up.    In words: what can you still learn about a species' past from a site that has been copied for an extremely long time?   "
},
{
  "id": "mc-q-c",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-q-c",
  "type": "Activity",
  "number": "3.5",
  "title": "",
  "body": "  We do not know the letter of the ancestor, so we take each letter to have probability . Explain why X has letter and Y has letter with probability     Use to show that this is the -entry of . So comparing two living species is like watching one site for steps.    Conclude that X and Y differ at a site with probability .     Over the steps between X and Y, a site changes times on average. Mutations are rare, so . Use this to obtain . Then treat this as an equation and solve it for .    Complete Cell C1 and record for the five values of .      In words: use the figure and your table to explain why is larger than , and why the gap grows.   The fraction of sites that differ, against the number of substitutions per site that really happened.      f(t) = 3\/4*(1 - exp(-4*t\/3))  g(t) = t      p = \\frac{3}{4}     p = d     p = \\frac{3}{4}\\left(1 - e^{-4d\/3}\\right)                  What would you conclude if two sequences differed at of their sites?   "
},
{
  "id": "mc-q-d",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-q-d",
  "type": "Activity",
  "number": "3.7",
  "title": "",
  "body": "  By hand: at how many of these sites do human and chimpanzee differ? Human and gibbon? For each pair find and the distance .    Complete Cell D1, which uses all sites. List the other four species in order of their distance from human. Which is our closest relative?      If the clock ticked at the same rate in every lineage, then human, chimpanzee and gorilla would all be equally far from the orangutan. Are they?     Fossils put the split between the human and the chimpanzee lineages at about million years ago. Their distance built up along two lineages of million years each. Estimate the number of substitutions per site per million years in one lineage.    Estimate when the gorilla lineage split off, using the average of the gorilla's distances to human and to chimpanzee. Do the same for the orangutan (the average of three distances) and the gibbon (the average of four).    In words: what do you have to assume about mutations in order to read times off this table?   "
},
{
  "id": "mc-part-e-2",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-part-e-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "transition transversion "
},
{
  "id": "mc-q-e",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-q-e",
  "type": "Activity",
  "number": "3.8",
  "title": "",
  "body": "  In the model of Jukes and Cantor, what fraction of all substitutions should be transitions?    Complete Cell E1. What fraction of the differences between human and chimpanzee are transitions? Between orangutan and gibbon? What does this say about the model?      Kimura gave transitions and transversions separate probabilities and . With the order A, G, C, T, his matrix is Show that , , and are eigenvectors of , and find their eigenvalues.      Your choice. Choose two positive fractions and with larger than and . Predict the four eigenvalues and check them with Cell E2.     The vector separates the pair A, G from the pair C, T, while separates A from G. Let be larger than and , as for rare mutations. Which eigenvalue has powers that die out faster, and why? What does that say about which kind of difference is hidden first?    In words: why is the fraction of transitions smaller for orangutan and gibbon than for human and chimpanzee, although the same kind of DNA is compared?   "
},
{
  "id": "mc-q-finish",
  "level": "2",
  "url": "proj-molecular-clocks.html#mc-q-finish",
  "type": "Activity",
  "number": "3.9",
  "title": "",
  "body": "  Run Cell F1. It prints each date twice, once from and once from . In which direction are our dates off, and does the error grow with age?    Which is closer to the published dates, or ? Use Part C to explain why the correction helps, and Part E to explain why it does not help enough.    Write one paragraph for a visitor of a natural history museum: how can DNA tell us when two species separated, and how far should we trust the dates? Use a result from at least two of Parts A to E.   "
},
{
  "id": "proj-finding-relatives",
  "level": "1",
  "url": "proj-finding-relatives.html",
  "type": "Section",
  "number": "4",
  "title": "Finding Relatives",
  "body": " Finding Relatives  Finding Relatives   A DNA test can tell you that a stranger is your cousin. Behind it is a product of a matrix with its own transpose. In this project you are given the DNA of 14 anonymous people. You find out who is related to whom, and you think about what that means for privacy.    Print this project (PDF)     How Your Group Works  You need Section 4.2 (matrix multiplication) and Section 4.3 (the transpose) for every part, and Section 5.3 (rank and null space) for Part E.     Start Together (10 minutes). Everyone reads A Person as a Vector and The Relationship Matrix and then does the warm-up.   Lead one part (35 minutes). Each member leads one of Parts A to E. You can all work at the same time: no part waits for another.   Check another part (5 minutes). Swap parts. Redo one step, run the Sage cells, and ask about anything you could not explain yourself. Then initial the part.   Finish Together (10 minutes). Compare what Parts C and D found, and discuss who should decide to share DNA.    Print the packet and write your answers in it. Use this page for reading and for Sage. If you use a screen reader, read the project here; the PDF is a print copy only.  The project is worth 30 points: 2 for Start Together, 5 for each part, and 3 for Finish Together. In each part, 3 points are for correct work with reasons (for the part as a whole, not question by question), 1 is for the line you typed in Sage and what it returned, and 1 is for saying in words what a result means. The whole group gets one mark.    A Person as a Vector  At most places in our DNA all people agree. A SNP (pronounced snip ) is a place where two versions are common; call them A and a. You have two copies of each chromosome, one from each parent, so at each SNP you have , or copies of A. This number is your genotype at the SNP. A child gets one copy from each parent. A parent with genotype passes on A or a with probability each.   One SNP in one family. The child gets one copy from each parent.         mother: A a (1)     father: A A (2)      a  A     child: a A (1)                 Here is a small invented family at SNPs. Each person is a row of genotypes:     The Relationship Matrix  To compare people fairly, we standardize. If a fraction of all copies in the population are A at SNP , a genotype at that SNP is replaced by which gives every SNP mean and variance if the two copies of a person are independent draws from the population. (A SNP with or does not vary, and is left out.) Put the standardized genotypes of people at SNPs into the rows of an matrix . The relationship matrix  is Two facts from statistics, which you may use: is close to , and is close to when persons and are unrelated. The errors shrink as grows.   Run Cell 1 before any other cell. It holds the real data, so it is long. If you reload the page, what you typed is gone and Cell 1 has to be run again, so copy your Sage lines into the packet as you go.     Start Together  Use the invented family of three.    Check that the third row is a possible child of the first two. At which SNPs did the parents' genotypes leave no choice about the child's?    Explain why a parent and a child can never have genotypes and at the same SNP. Do the mother and the father have such a SNP?    A parent with genotype passes on A with probability . Show that at each SNP the child's genotype is, on average, the average of the parents' genotypes.      Part A: How Many SNPs Are Enough?  Suppose that at all SNPs of the invented family. Then a genotype becomes .    Let be the matrix with the entries for mother, father and child. Show that , and compute by hand.    A parent and a child should score about . Which entries of are near the values you would hope for, and which are not?     Complete Cell A1 to check your matrix.       Your choice. Cell A2 invents families and strangers with SNPs each, and prints six scores of each kind. Try , and then at least two other values, and run each of them several times. From about which on do the scores reliably separate a parent and child from two strangers?     For two strangers and independent SNPs the typical size of the score is about . Second cousins should score and third cousins . How many SNPs does it take before is smaller than ?    In words: consumer DNA tests read several hundred thousand SNPs. Why so many, when far fewer are enough to recognize a parent and child?      Part B: Why a Parent and Child Score One Half  Let be the rows of , each a matrix.    What is the size of ? Explain why .    Show that . What does this say about the scores?    The child C of M and F is, on average, half of each parent. Write where records the luck of which copies were passed on. Assume that , that the parents are unrelated, so , and that luck has nothing to do with the mother: . Show that .     The child C grows up and has a child K with a partner D from another family, so , where again has nothing to do with M. Show that K and the grandmother M score .    Complete Cell B1, which invents three generations with SNPs. Does the matrix agree with your results?      What score do you expect for a great-grandmother and her great-grandchild? After how many generations is the score below ?    In words: two half-sisters, who share only their mother, also score about . What can the score tell you about two people, and what can it not tell you?      Part C: Find the Families  The people P1 to P14 are real. They gave DNA to the International HapMap Project, which made it public for research without names . Some of them are related. Find out who.    Run Cell C1, which computes from the SNPs. Between which values do the diagonal entries lie? The scores of two different people form two clearly separate groups. Between which values does each group lie?     Complete Cell C2 to list the related pairs.      The sample contains three complete trios : two parents and their child. Find them. In each trio, which person is the child, and how does tell you?      Your choice. Choose one trio and put the child's name first in the list of Cell C3. Copy the block, and compare each entry with the value you would expect.     One related pair is not part of a trio. Can tell you which of the two is the parent? Why or why not?    Which people have no relatives in the sample?    In words: imagine the matrix with the people listed family by family. What pattern would you see?      Part D: Checking the Rule of Inheritance  A parent and a child never have genotypes and at the same SNP. Matrices can check this for all pairs of people at once. Let be the matrix with a wherever a person has genotype , and elsewhere. Let be the matrix with a wherever a person has genotype , and elsewhere.    Explain why the -entry of is the number of SNPs at which person has genotype and person has genotype .    Let . What does count? Use the rules for the transpose to show that is symmetric.    By hand: write down and for the invented family of three in A Person as a Vector (rows: mother, father, child), and compute .     Complete Cell D1 for the real people. Which pairs of people have an entry of below ?      Two of these pairs have an entry of , not . Suggest an explanation.     Your choice. Choose one person and find, from the list, everyone who could be a parent or a child of that person. Could two strangers have an entry of if we looked at only SNPs? Use the numbers for the other pairs to estimate how many such SNPs strangers have among .    In words: does a small entry of prove that two people are parent and child? What does a large entry prove?      Part E: Too Many Unknowns  Geneticists would like to know how much each SNP adds to a person's height. That is a linear system with one equation for each person and one unknown for each SNP.    Let be any matrix. Explain why every column of lies in , and deduce that and .    Let be the matrix of the genotypes at the first SNPs. Complete Cell E1 and explain the five ranks with the result above.      Suppose that , where is the height of person and is the effect of SNP . With our people and SNPs, how many free variables does this system have at least?      Your choice. Invent heights for the people in Cell E2, as silly as you like, and run it. How well do the effects that Sage finds explain your heights?     Let be one solution and let be a nonzero vector in . Show that explains the heights equally well. What does this mean for finding the effects of the SNPs?    A well-known study of height had people and SNPs . Is its system better off? Find the smallest possible number of free variables.    In words: your invented heights were explained perfectly. Why is a perfect fit not evidence that the effects are real?      Finish Together: What Your Relatives Reveal About You  Part C used scores and Part D used the rule of inheritance. They are two independent ways to look for parents and children.    Compare the lists of pairs from Parts C and D. Do they agree? Write down the families you found.    Enter the two parents of one trio in Cell F1. It counts the SNPs at which neither parent has genotype . Why is the child's genotype known exactly at these SNPs, even if the child never took a test?     In 2018 researchers studied a database of million people who had taken a consumer DNA test. They estimated that about of searches for a person of European descent would find a third cousin or a closer relative, which can be enough to identify the person . Write one paragraph: whose decision should it be to share genetic data? Use a result from at least two of Parts A to E.      Hand In Your Work    Check that every part has a second member's initials, and that everyone has signed the cover.  Scan all the pages of the packet, in order, into one PDF.  One member uploads the PDF to Gradescope and adds the other members to the submission. Everyone in the group then sees the same mark and the same comments.       Going Further (Not Graded)    A child as a combination of the parents. With least squares (Section 10.5), find the numbers and that make as close as possible to the child's row for one of your trios. What do you expect from Part B? Try it also with two people who are not the parents.  The other half. In Part B, assume also that has nothing to do with F and that . Show that . In words: how much of a child's genotype is fixed by the parents' genotypes, and how much is chance?      References  J. Yang et al., Common SNPs explain a large proportion of the heritability for human height , Nature Genetics 42 (2010), 565 569.  The International HapMap 3 Consortium, Integrating common and rare genetic variation in diverse human populations , Nature 467 (2010), 52 58.  A. T. Marees et al., A tutorial on conducting genome-wide association studies: quality control and statistical analysis , International Journal of Methods in Psychiatric Research 27 (2018), e1608. Our data come from its public repository .  Y. Erlich, T. Shor, I. Pe'er and S. Carmi, Identity inference of genomic data using long-range familial searches , Science 362 (2018), 690 694.   "
},
{
  "id": "fr-person-2",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-person-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "SNP genotype "
},
{
  "id": "fr-fig-rule",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-fig-rule",
  "type": "Figure",
  "number": "4.1",
  "title": "",
  "body": " One SNP in one family. The child gets one copy from each parent.         mother: A a (1)     father: A A (2)      a  A     child: a A (1)                "
},
{
  "id": "fr-matrix-2",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-matrix-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "relationship matrix "
},
{
  "id": "fr-q-start",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-q-start",
  "type": "Activity",
  "number": "4.2",
  "title": "",
  "body": "  Check that the third row is a possible child of the first two. At which SNPs did the parents' genotypes leave no choice about the child's?    Explain why a parent and a child can never have genotypes and at the same SNP. Do the mother and the father have such a SNP?    A parent with genotype passes on A with probability . Show that at each SNP the child's genotype is, on average, the average of the parents' genotypes.   "
},
{
  "id": "fr-q-a",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-q-a",
  "type": "Activity",
  "number": "4.3",
  "title": "",
  "body": "  Let be the matrix with the entries for mother, father and child. Show that , and compute by hand.    A parent and a child should score about . Which entries of are near the values you would hope for, and which are not?     Complete Cell A1 to check your matrix.       Your choice. Cell A2 invents families and strangers with SNPs each, and prints six scores of each kind. Try , and then at least two other values, and run each of them several times. From about which on do the scores reliably separate a parent and child from two strangers?     For two strangers and independent SNPs the typical size of the score is about . Second cousins should score and third cousins . How many SNPs does it take before is smaller than ?    In words: consumer DNA tests read several hundred thousand SNPs. Why so many, when far fewer are enough to recognize a parent and child?   "
},
{
  "id": "fr-q-b",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-q-b",
  "type": "Activity",
  "number": "4.4",
  "title": "",
  "body": "  What is the size of ? Explain why .    Show that . What does this say about the scores?    The child C of M and F is, on average, half of each parent. Write where records the luck of which copies were passed on. Assume that , that the parents are unrelated, so , and that luck has nothing to do with the mother: . Show that .     The child C grows up and has a child K with a partner D from another family, so , where again has nothing to do with M. Show that K and the grandmother M score .    Complete Cell B1, which invents three generations with SNPs. Does the matrix agree with your results?      What score do you expect for a great-grandmother and her great-grandchild? After how many generations is the score below ?    In words: two half-sisters, who share only their mother, also score about . What can the score tell you about two people, and what can it not tell you?   "
},
{
  "id": "fr-q-c",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-q-c",
  "type": "Activity",
  "number": "4.5",
  "title": "",
  "body": "  Run Cell C1, which computes from the SNPs. Between which values do the diagonal entries lie? The scores of two different people form two clearly separate groups. Between which values does each group lie?     Complete Cell C2 to list the related pairs.      The sample contains three complete trios : two parents and their child. Find them. In each trio, which person is the child, and how does tell you?      Your choice. Choose one trio and put the child's name first in the list of Cell C3. Copy the block, and compare each entry with the value you would expect.     One related pair is not part of a trio. Can tell you which of the two is the parent? Why or why not?    Which people have no relatives in the sample?    In words: imagine the matrix with the people listed family by family. What pattern would you see?   "
},
{
  "id": "fr-q-d",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-q-d",
  "type": "Activity",
  "number": "4.6",
  "title": "",
  "body": "  Explain why the -entry of is the number of SNPs at which person has genotype and person has genotype .    Let . What does count? Use the rules for the transpose to show that is symmetric.    By hand: write down and for the invented family of three in A Person as a Vector (rows: mother, father, child), and compute .     Complete Cell D1 for the real people. Which pairs of people have an entry of below ?      Two of these pairs have an entry of , not . Suggest an explanation.     Your choice. Choose one person and find, from the list, everyone who could be a parent or a child of that person. Could two strangers have an entry of if we looked at only SNPs? Use the numbers for the other pairs to estimate how many such SNPs strangers have among .    In words: does a small entry of prove that two people are parent and child? What does a large entry prove?   "
},
{
  "id": "fr-q-e",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-q-e",
  "type": "Activity",
  "number": "4.7",
  "title": "",
  "body": "  Let be any matrix. Explain why every column of lies in , and deduce that and .    Let be the matrix of the genotypes at the first SNPs. Complete Cell E1 and explain the five ranks with the result above.      Suppose that , where is the height of person and is the effect of SNP . With our people and SNPs, how many free variables does this system have at least?      Your choice. Invent heights for the people in Cell E2, as silly as you like, and run it. How well do the effects that Sage finds explain your heights?     Let be one solution and let be a nonzero vector in . Show that explains the heights equally well. What does this mean for finding the effects of the SNPs?    A well-known study of height had people and SNPs . Is its system better off? Find the smallest possible number of free variables.    In words: your invented heights were explained perfectly. Why is a perfect fit not evidence that the effects are real?   "
},
{
  "id": "fr-q-finish",
  "level": "2",
  "url": "proj-finding-relatives.html#fr-q-finish",
  "type": "Activity",
  "number": "4.8",
  "title": "",
  "body": "  Compare the lists of pairs from Parts C and D. Do they agree? Write down the families you found.    Enter the two parents of one trio in Cell F1. It counts the SNPs at which neither parent has genotype . Why is the child's genotype known exactly at these SNPs, even if the child never took a test?     In 2018 researchers studied a database of million people who had taken a consumer DNA test. They estimated that about of searches for a person of European descent would find a third cousin or a closer relative, which can be enough to identify the person . Write one paragraph: whose decision should it be to share genetic data? Use a result from at least two of Parts A to E.   "
},
{
  "id": "proj-seeing-inside",
  "level": "1",
  "url": "proj-seeing-inside.html",
  "type": "Section",
  "number": "5",
  "title": "Seeing Inside",
  "body": " Seeing Inside  Seeing Inside   A CT scanner never sees the inside of a body. It measures how much X-rays lose on their way through, from many sides, and then it solves a linear system with one unknown for each point of the picture. In this project you build a small scanner, look for what it cannot see, and rebuild a hidden picture from its readings.    Print this project (PDF)     How Your Group Works  You need Section 1.4 (row reduction) for Part A, Section 2.3 (homogeneous systems) and Section 5.3 (column space, null space, rank) for Parts B, C and D, and Section 4.4 (the inverse) for Part E.     Start Together (10 minutes). Everyone reads From X-Rays to Equations and then does the warm-up.   Lead one part (35 minutes). Each member leads one of Parts A to E. You can all work at the same time: no part waits for another.   Check another part (5 minutes). Swap parts. Redo one step, run the Sage cells, and ask about anything you could not explain yourself. Then initial the part.   Finish Together (10 minutes). Put the parts together and advise a hospital that wants to use fewer rays.    Print the packet and write your answers in it. Use this page for reading and for Sage. If you use a screen reader, read the project here; the PDF is a print copy only.  The project is worth 30 points: 2 for Start Together, 5 for each part, and 3 for Finish Together. In each part, 3 points are for correct work with reasons (for the part as a whole, not question by question), 1 is for the line you typed in Sage and what it returned, and 1 is for saying in words what a result means. The whole group gets one mark.    From X-Rays to Equations  Cut a slice of the body into small squares, called pixels . Number the pixels row by row, and let be the density of the material in pixel . An X-ray that passes through the slice gets weaker. We use a simple model: from this a detector finds one number, the sum of the densities of the pixels on the ray. This number is the reading of the ray. (In a real scanner the reading is the logarithm of the factor by which the ray gets weaker, and each density is multiplied by the distance that the ray travels inside the pixel.)   A slice cut into pixels, and four rays. Each reading is the sum of the densities on the ray.          x_1     x_2     x_3     x_4      b_1   b_2     b_3   b_4                     Every ray gives one linear equation. Together they form a system . The vector is the unknown picture and holds the readings. The entry of the scanner matrix  is if ray passes through pixel , and otherwise.  The first scan of a patient was made in London on 1 October 1971, with a scanner built by Godfrey Hounsfield at the company EMI . It took parallel readings in each of directions and made a picture of pixels . Hounsfield shared the Nobel Prize in Medicine in 1979 with Allan Cormack, who had worked out the mathematics on his own.   Run Cell 1 before any other cell. If you reload the page, what you typed is gone and Cell 1 has to be run again, so copy your Sage lines into the packet as you go.     Start Together  Use the scanner of the figure, with two row rays and two column rays.    Write down the four equations and the scanner matrix .    The readings are . Find two different pictures with whole numbers that fit all four readings.    Explain why for every picture. What does this say about the four equations?      Part A: Solve a Small Scan  The scanner with two row rays and two column rays now gives the readings .    Write down the augmented matrix, row reduce it by hand, and give the general solution.    Densities cannot be negative. If they are also whole numbers, which pictures are possible?    We send one more ray along the diagonal, through pixels and . Its reading is . Which picture is it?     A picture is scanned along its three rows and three columns, and all six readings are . Complete Cell A1. How many free variables are there?      Find two very different pictures with these readings. (One of them can be as dull as possible. For the other, remember Section 1.6.)     Your choice. Change one of the six readings in Cell A1 to another number and run the cell again. What does the last row of the result say? Why can no picture give these readings?    In words: what does a free variable mean to a doctor who looks at the picture? What does an inconsistent system mean?      Part B: Ghosts  A ghost is a picture whose readings are all . Ghosts may have negative entries. They are the vectors that the scanner cannot see.    Find all ghosts of the scanner with two row rays and two column rays. Give a basis of .    Show that if the picture has the readings , then so does for every ghost . Show also that any two pictures with the same readings differ by a ghost (or are equal).    Now take a picture with three row rays and three column rays. Find a ghost with exactly four nonzero entries, all of them or . How many places are there for such a ghost, if we do not count its negative separately?     The scanner matrix of (c) has rank . What is the dimension of its null space? Can the ghosts that you counted in (c) be linearly independent?    Complete Cell B1, which shows a basis of the null space as pictures. Are these ghosts of the kind you found in (c)?       Your choice. In Cell B2, type a picture with numbers of your choice, and add a multiple of a ghost to it. Run the cell. What is the same for the two pictures, and what is different?     In words: could a small tumor hide from a scanner that uses only row and column rays? What would have to be true of the rest of the tissue?      Part C: How Many Rays Are Enough?  The scanner determines every picture exactly when , that is, when is the number of pixels, .    An scanner with row and column rays has rays. Explain why its rank is at most , and conclude that it never determines the picture when .    Add the two diagonal directions. Each has rays, so now there are rays. For which are there at least as many rays as pixels?    Complete Cell C1, which uses these four directions. For which does the scanner determine every picture? Compare with (b).       For the rank is . How many independent ghosts are there? Check by hand that is a ghost for all four directions.     Your choice. A direction is a pair : two pixels are on the same ray when is the same for both. In Cell C2, use pairs of numbers from to , and look for directions that determine every picture. How few directions can you manage?     The first real scanner took readings in each of directions for a picture of pixels. How many equations and how many unknowns is that?    In words: why can a scanner with more readings than pixels still fail to determine the picture? Use what you saw in (c).      Part D: Rebuild a Hidden Picture  Cell 1 contains the readings of three hidden pictures. Each was scanned in eight directions, which gives rays.    First by hand: number the pixels of a picture to , row by row. Write down the rows of the scanner matrix for the ray through the second row, the ray through the third column, and the ray along the diagonal from the upper left to the lower right corner.    Suppose that has columns and rank . Explain why has at most one solution. So if a picture gave the readings, we can be sure to find it.     Your choice. Choose one of the three scans and complete Cell D1. What is hidden in it?       There are equations for only unknowns. Why is the system consistent all the same?    Cell D2 uses only the row and column rays of the same scan. Sage finds a picture that fits them. Is it the hidden picture? Why does this not contradict (b)?     Add directions from the list eight in Cell 1 to Cell D2, one at a time, in the order of the list. After how many directions is the hidden picture found?    In words: the wrong picture in (e) fits every reading that was taken. What would you tell a doctor who sees only that picture?      Part E: Small Errors  No detector is perfect. Here is a scanner with four rays that do determine the picture: the two rows, the first column, and the diagonal through pixels and :     Solve for a general , and write down . (Start by computing .)    The readings contain an error : the detector reports . Show that the picture we compute is wrong by . How wrong is each pixel if the fourth reading is too large by and the others are exact?      Your choice. Cell E1 scans a simple picture with rays, so that is square and invertible, and adds a random error between and to each reading. Complete it. Try , and two values of your own. How does the largest error in the picture compare with ?      Cell E1 uses only of the rays. Suppose that we use all readings, with their small errors. Use to explain why the system then has no solution, almost certainly.    Run Cell E2, which compares the rank of with the rank of the augmented matrix. How does it confirm your answer?     In words: a real scanner takes far more readings than it needs, although the system then has no exact solution. What could the computer look for instead of an exact solution? Why are the extra readings still useful?      Finish Together: Advice for a Hospital  X-rays are harmful in large amounts, so a hospital wants to use as few directions as possible. It owns a scanner with pixels and the eight directions of Cell 1.     Run Cell F1. In this order, after how many directions are no ghosts left? Then change the order of the numbers to in the cell, and run it again a few times. What is the smallest number of directions that you can find?    The director says: The first five directions of the list give readings for pixels. That is more equations than unknowns, so five directions are enough. Is the director right?    Write one paragraph of advice to the director. Use a result from at least two of Parts A to E. Say what could go wrong with too few directions, and name one thing that a doctor knows about bodies that the matrix does not.      Hand In Your Work    Check that every part has a second member's initials, and that everyone has signed the cover.  Scan all the pages of the packet, in order, into one PDF.  One member uploads the PDF to Gradescope and adds the other members to the submission. Everyone in the group then sees the same mark and the same comments.       Going Further (Not Graded)    The best fit. In Cell E2 the noisy readings have no exact solution. Use least squares (Section 10.5) to find the picture that comes closest, and compare its largest error with the one in Cell E1. Which is better, readings or ?  Slanted rays. In a real scanner a ray crosses some pixels through the middle and cuts only a corner off others. How would you change the entries of to take this into account?      References  The Nobel Prize, Perspectives: With a little help from my friends , nobelprize.org .  W. A. Kalender, X-ray computed tomography , Physics in Medicine and Biology 51 (2006), R29 R43.   "
},
{
  "id": "si-equations-2",
  "level": "2",
  "url": "proj-seeing-inside.html#si-equations-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "pixels reading "
},
{
  "id": "si-fig-scanner",
  "level": "2",
  "url": "proj-seeing-inside.html#si-fig-scanner",
  "type": "Figure",
  "number": "5.1",
  "title": "",
  "body": " A slice cut into pixels, and four rays. Each reading is the sum of the densities on the ray.          x_1     x_2     x_3     x_4      b_1   b_2     b_3   b_4                    "
},
{
  "id": "si-equations-4",
  "level": "2",
  "url": "proj-seeing-inside.html#si-equations-4",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "scanner matrix "
},
{
  "id": "si-q-start",
  "level": "2",
  "url": "proj-seeing-inside.html#si-q-start",
  "type": "Activity",
  "number": "5.2",
  "title": "",
  "body": "  Write down the four equations and the scanner matrix .    The readings are . Find two different pictures with whole numbers that fit all four readings.    Explain why for every picture. What does this say about the four equations?   "
},
{
  "id": "si-q-a",
  "level": "2",
  "url": "proj-seeing-inside.html#si-q-a",
  "type": "Activity",
  "number": "5.3",
  "title": "",
  "body": "  Write down the augmented matrix, row reduce it by hand, and give the general solution.    Densities cannot be negative. If they are also whole numbers, which pictures are possible?    We send one more ray along the diagonal, through pixels and . Its reading is . Which picture is it?     A picture is scanned along its three rows and three columns, and all six readings are . Complete Cell A1. How many free variables are there?      Find two very different pictures with these readings. (One of them can be as dull as possible. For the other, remember Section 1.6.)     Your choice. Change one of the six readings in Cell A1 to another number and run the cell again. What does the last row of the result say? Why can no picture give these readings?    In words: what does a free variable mean to a doctor who looks at the picture? What does an inconsistent system mean?   "
},
{
  "id": "si-part-b-2",
  "level": "2",
  "url": "proj-seeing-inside.html#si-part-b-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "ghost "
},
{
  "id": "si-q-b",
  "level": "2",
  "url": "proj-seeing-inside.html#si-q-b",
  "type": "Activity",
  "number": "5.4",
  "title": "",
  "body": "  Find all ghosts of the scanner with two row rays and two column rays. Give a basis of .    Show that if the picture has the readings , then so does for every ghost . Show also that any two pictures with the same readings differ by a ghost (or are equal).    Now take a picture with three row rays and three column rays. Find a ghost with exactly four nonzero entries, all of them or . How many places are there for such a ghost, if we do not count its negative separately?     The scanner matrix of (c) has rank . What is the dimension of its null space? Can the ghosts that you counted in (c) be linearly independent?    Complete Cell B1, which shows a basis of the null space as pictures. Are these ghosts of the kind you found in (c)?       Your choice. In Cell B2, type a picture with numbers of your choice, and add a multiple of a ghost to it. Run the cell. What is the same for the two pictures, and what is different?     In words: could a small tumor hide from a scanner that uses only row and column rays? What would have to be true of the rest of the tissue?   "
},
{
  "id": "si-q-c",
  "level": "2",
  "url": "proj-seeing-inside.html#si-q-c",
  "type": "Activity",
  "number": "5.5",
  "title": "",
  "body": "  An scanner with row and column rays has rays. Explain why its rank is at most , and conclude that it never determines the picture when .    Add the two diagonal directions. Each has rays, so now there are rays. For which are there at least as many rays as pixels?    Complete Cell C1, which uses these four directions. For which does the scanner determine every picture? Compare with (b).       For the rank is . How many independent ghosts are there? Check by hand that is a ghost for all four directions.     Your choice. A direction is a pair : two pixels are on the same ray when is the same for both. In Cell C2, use pairs of numbers from to , and look for directions that determine every picture. How few directions can you manage?     The first real scanner took readings in each of directions for a picture of pixels. How many equations and how many unknowns is that?    In words: why can a scanner with more readings than pixels still fail to determine the picture? Use what you saw in (c).   "
},
{
  "id": "si-q-d",
  "level": "2",
  "url": "proj-seeing-inside.html#si-q-d",
  "type": "Activity",
  "number": "5.6",
  "title": "",
  "body": "  First by hand: number the pixels of a picture to , row by row. Write down the rows of the scanner matrix for the ray through the second row, the ray through the third column, and the ray along the diagonal from the upper left to the lower right corner.    Suppose that has columns and rank . Explain why has at most one solution. So if a picture gave the readings, we can be sure to find it.     Your choice. Choose one of the three scans and complete Cell D1. What is hidden in it?       There are equations for only unknowns. Why is the system consistent all the same?    Cell D2 uses only the row and column rays of the same scan. Sage finds a picture that fits them. Is it the hidden picture? Why does this not contradict (b)?     Add directions from the list eight in Cell 1 to Cell D2, one at a time, in the order of the list. After how many directions is the hidden picture found?    In words: the wrong picture in (e) fits every reading that was taken. What would you tell a doctor who sees only that picture?   "
},
{
  "id": "si-q-e",
  "level": "2",
  "url": "proj-seeing-inside.html#si-q-e",
  "type": "Activity",
  "number": "5.7",
  "title": "",
  "body": "  Solve for a general , and write down . (Start by computing .)    The readings contain an error : the detector reports . Show that the picture we compute is wrong by . How wrong is each pixel if the fourth reading is too large by and the others are exact?      Your choice. Cell E1 scans a simple picture with rays, so that is square and invertible, and adds a random error between and to each reading. Complete it. Try , and two values of your own. How does the largest error in the picture compare with ?      Cell E1 uses only of the rays. Suppose that we use all readings, with their small errors. Use to explain why the system then has no solution, almost certainly.    Run Cell E2, which compares the rank of with the rank of the augmented matrix. How does it confirm your answer?     In words: a real scanner takes far more readings than it needs, although the system then has no exact solution. What could the computer look for instead of an exact solution? Why are the extra readings still useful?   "
},
{
  "id": "si-q-finish",
  "level": "2",
  "url": "proj-seeing-inside.html#si-q-finish",
  "type": "Activity",
  "number": "5.8",
  "title": "",
  "body": "  Run Cell F1. In this order, after how many directions are no ghosts left? Then change the order of the numbers to in the cell, and run it again a few times. What is the smallest number of directions that you can find?    The director says: The first five directions of the list give readings for pixels. That is more equations than unknowns, so five directions are enough. Is the director right?    Write one paragraph of advice to the director. Use a result from at least two of Parts A to E. Say what could go wrong with too few directions, and name one thing that a doctor knows about bodies that the matrix does not.   "
},
{
  "id": "proj-ranking-teams",
  "level": "1",
  "url": "proj-ranking-teams.html",
  "type": "Section",
  "number": "6",
  "title": "Ranking Teams",
  "body": " Ranking Teams  Ranking Teams   Who is really the best team in the league? Wins alone do not say how close the games were or how strong the opponents were. In this project you turn a full season of Santa Clara's own basketball conference into a linear system with no solution, and find the ratings that come closest.    Print this project (PDF)     How Your Group Works  This is the one project that uses Chapter 10. You need Section 10.5 (least squares and the normal equations) for every part, and Section 5.3 (null space and rank) for Part B. Part E also uses the dot product of Section 10.1 .     Start Together (10 minutes). Everyone reads Ratings from Margins and The Season and then does the warm-up.   Lead one part (35 minutes). Each member leads one of Parts A to E. You can all work at the same time: no part waits for another.   Check another part (5 minutes). Swap parts. Redo one step, run the Sage cells, and ask about anything you could not explain yourself. Then initial the part.   Finish Together (10 minutes). Put the parts together and compare your ratings with the official standings.    Print the packet and write your answers in it. Use this page for reading and for Sage. If you use a screen reader, read the project here; the PDF is a print copy only.  The project is worth 30 points: 2 for Start Together, 5 for each part, and 3 for Finish Together. In each part, 3 points are for correct work with reasons (for the part as a whole, not question by question), 1 is for the line you typed in Sage and what it returned, and 1 is for saying in words what a result means. The whole group gets one mark.    Ratings from Margins  In 1997 Kenneth Massey, then a college student, wrote his honors thesis about rating sports teams with linear algebra . A version of his ratings was later used to help select the teams for the main college football bowl games. The idea is to give each team a number , its rating , so that the difference of two ratings predicts the margin of a game: Every game gives one equation. With games and teams we get a system . Each row of the  game matrix  has a for one team, a for its opponent, and elsewhere. The vector holds the margins.   A small league. An arrow from a team to the team it beat carries the margin.           A  B  C     4     2     9                 Such a system almost never has a solution, so we look for a least-squares solution , which solves the normal equations . Since only differences of ratings matter, we also ask that the ratings add up to . Then is the rating of an average team.    The Season  Our data are all conference games of the 2025 26 men's season of the West Coast Conference . Each of the teams played games, at home and away. In each game the home team comes first, and the margin is the points of the home team minus the points of the visitors.   Run Cell 1 before any other cell. If you reload the page, what you typed is gone and Cell 1 has to be run again, so copy your Sage lines into the packet as you go.     Start Together  Use the small league of the figure: A beat B by points, B beat C by , and A beat C by .    Write the three games as a system with .    Show that no ratings fit all three games exactly.    Show that adding the same number to all three ratings does not change any predicted margin.      Part A: A Small League by Hand  Use the small league of the figure: A beat B by points, B beat C by , and A beat C by . Its system has the rows A B, B C, A C, and the columns A, B, C.    Compute and by hand.    What do the diagonal entries of count? The entries off the diagonal? What is the entry of for a team?    Solve the normal equations together with . (Use the last equation to simplify the others.)     Complete Cell A1. To make the ratings add up to , it adds one row of ones to and a to . Compare with your result.      The residual compares the real margins with the predicted ones. Compute it by hand, and check that . Why must this be true?     Your choice. Change one of the three margins in Cell A1. First predict which team's rating goes up and which goes down, and by how much. Then run the cell.    In words: what does the rating say about team A?      Part B: What Ratings Cannot Say  Let be the vector in whose entries are all , and let be the game matrix of a league with teams.    Show that . Deduce that if solves the normal equations, then so does for every number .    Suppose that . What does this say about two teams that have played each other? Explain why if any two teams are linked by a chain of games.    What is then the rank of ? What is it for our league of teams after a full season?    Two leagues of three teams each never play each other, but inside each league any two teams are linked by a chain of games. All six teams are put into one game matrix. What is the dimension of its null space? Give a basis.      Your choice. Cell B1 uses only the first games of the real season. Complete it and try several values of . What is the smallest for which the rank is ?      Explain why games can never be enough, whatever the schedule of teams looks like.    Suppose that the null space has dimension . What does it mean for the list of ratings?    In words: two leagues play thousands of games, but never against each other. Why can no amount of data tell us which league is better?      Part C: The Full Season  Now use all games of the West Coast Conference.    What is the size of ? How many nonzero entries are in each row? How many entries and how many entries are in the column of Santa Clara?    Complete Cell C1. Which are the top three teams, and what are their ratings?      Look at the row of the normal equations that belongs to team . Show that (An opponent that was played twice counts twice.)      Your choice. Choose a team and enter its code in Cell C2. Check the formula of (c) for this team by hand with the numbers that the cell prints.     Pacific and San Francisco both won of their games. Use Cell C2 for both. Which had the better average margin, and which had the stronger opponents? By how much do their ratings differ?    In words: what does Santa Clara's rating say about a game against an average team of the conference? And about a game against Gonzaga, leaving aside who plays at home?      Part D: Predicting Games  A rating is only useful if it says something about games that have not been played yet. Cell D1 finds the ratings from the first games, up to 31 January 2026, and then predicts the games that followed.    Suppose that home team plays visitor . How do you read the predicted margin, and the predicted winner, from the ratings? Which entry of is it?    Complete Cell D1. How many of the winners are predicted correctly?      Two simpler rules: toss a coin, or always choose the home team. How many of the games would each get right? Is our rating better?      Your choice. Cell D2 lists the late games that were predicted wrongly. Choose one. Was it a close call or a real surprise? Compare the two margins.     If we find the ratings from all games and then predict the same games, winners are right, which is . Why is this not a fair test of the method?    In Cell D1 change games[:64] to games[:20] and then to games[:40] , but keep the same late games. How many winners are right each time? Why must the late games stay the same? Does this method need a long season?    In words: even a perfect list of ratings would not predict every game. Name two things that decide a game and that are not in the matrix.      Part E: The Home Court  Teams play better at home. We can measure by how much: add one unknown , the home advantage , and write     The unknowns are now the ratings and . How does the matrix of the system change?    Two teams play each other twice. A wins by at home, and B wins by at home. Find , and , with . What do you learn from the two games?    Complete Cell E1 for the whole season. What is the home advantage? Compare the new ratings with the old ones, which are printed beside them.       The ratings did not change at all. To see why, find the dot product of the new column with the column of one team in . (Every team played games at home and away.)    Cell E2 compares the two least-squares errors. Explain why adding a column to a matrix can never make the least-squares error larger.      Your choice. Choose two teams. Use the ratings and to predict the margin of a game at the home of each. Does the predicted winner depend on the place?    In words: is the home advantage large enough to matter? Use a number from Cell E2.      Finish Together: Who Is the Best?  The official standings are ordered by wins. Cell F1 prints the wins next to the ratings. Teams with the same number of wins are printed in the order of their ratings; the conference has its own rules for ties.     Run Cell F1. Which teams have the same place in both lists? Which team is placed much lower by its rating than by its wins?    Explain what must have happened in this team's games. Which result of Part C or Part A helps?    The conference wants to choose between the two lists for seeding its tournament. Write one paragraph of advice. Use a result from at least two of Parts A to E, and name one way in which a team could take advantage of a ranking by margins.      Hand In Your Work    Check that every part has a second member's initials, and that everyone has signed the cover.  Scan all the pages of the packet, in order, into one PDF.  One member uploads the PDF to Gradescope and adds the other members to the submission. Everyone in the group then sees the same mark and the same comments.       Going Further (Not Graded)    Running up the score. Change the function margins in Cell 1 so that no margin counts for more than points, and run Cell C1 again. Which teams move?  Offense and defense. Give each team two numbers, one for the points it scores and one for the points it allows. What are the unknowns now, and what does a row of the matrix look like?      References  K. Massey, Statistical models applied to the rating of sports teams , honors thesis, Bluefield College, 1997, masseyratings.com .  Results of the 2025 26 West Coast Conference men's basketball season (regular season, without the tournament), from ESPN through the sportsdataverse data releases . The win loss records agree with the published standings.  A. N. Langville and C. D. Meyer, Who's #1? The Science of Rating and Ranking , Princeton University Press, 2012, Chapter 2.   "
},
{
  "id": "rt-ratings-2",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-ratings-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "rating game matrix "
},
{
  "id": "rt-fig-league",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-fig-league",
  "type": "Figure",
  "number": "6.1",
  "title": "",
  "body": " A small league. An arrow from a team to the team it beat carries the margin.           A  B  C     4     2     9                "
},
{
  "id": "rt-q-start",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-q-start",
  "type": "Activity",
  "number": "6.2",
  "title": "",
  "body": "  Write the three games as a system with .    Show that no ratings fit all three games exactly.    Show that adding the same number to all three ratings does not change any predicted margin.   "
},
{
  "id": "rt-q-a",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-q-a",
  "type": "Activity",
  "number": "6.3",
  "title": "",
  "body": "  Compute and by hand.    What do the diagonal entries of count? The entries off the diagonal? What is the entry of for a team?    Solve the normal equations together with . (Use the last equation to simplify the others.)     Complete Cell A1. To make the ratings add up to , it adds one row of ones to and a to . Compare with your result.      The residual compares the real margins with the predicted ones. Compute it by hand, and check that . Why must this be true?     Your choice. Change one of the three margins in Cell A1. First predict which team's rating goes up and which goes down, and by how much. Then run the cell.    In words: what does the rating say about team A?   "
},
{
  "id": "rt-q-b",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-q-b",
  "type": "Activity",
  "number": "6.4",
  "title": "",
  "body": "  Show that . Deduce that if solves the normal equations, then so does for every number .    Suppose that . What does this say about two teams that have played each other? Explain why if any two teams are linked by a chain of games.    What is then the rank of ? What is it for our league of teams after a full season?    Two leagues of three teams each never play each other, but inside each league any two teams are linked by a chain of games. All six teams are put into one game matrix. What is the dimension of its null space? Give a basis.      Your choice. Cell B1 uses only the first games of the real season. Complete it and try several values of . What is the smallest for which the rank is ?      Explain why games can never be enough, whatever the schedule of teams looks like.    Suppose that the null space has dimension . What does it mean for the list of ratings?    In words: two leagues play thousands of games, but never against each other. Why can no amount of data tell us which league is better?   "
},
{
  "id": "rt-q-c",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-q-c",
  "type": "Activity",
  "number": "6.5",
  "title": "",
  "body": "  What is the size of ? How many nonzero entries are in each row? How many entries and how many entries are in the column of Santa Clara?    Complete Cell C1. Which are the top three teams, and what are their ratings?      Look at the row of the normal equations that belongs to team . Show that (An opponent that was played twice counts twice.)      Your choice. Choose a team and enter its code in Cell C2. Check the formula of (c) for this team by hand with the numbers that the cell prints.     Pacific and San Francisco both won of their games. Use Cell C2 for both. Which had the better average margin, and which had the stronger opponents? By how much do their ratings differ?    In words: what does Santa Clara's rating say about a game against an average team of the conference? And about a game against Gonzaga, leaving aside who plays at home?   "
},
{
  "id": "rt-q-d",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-q-d",
  "type": "Activity",
  "number": "6.6",
  "title": "",
  "body": "  Suppose that home team plays visitor . How do you read the predicted margin, and the predicted winner, from the ratings? Which entry of is it?    Complete Cell D1. How many of the winners are predicted correctly?      Two simpler rules: toss a coin, or always choose the home team. How many of the games would each get right? Is our rating better?      Your choice. Cell D2 lists the late games that were predicted wrongly. Choose one. Was it a close call or a real surprise? Compare the two margins.     If we find the ratings from all games and then predict the same games, winners are right, which is . Why is this not a fair test of the method?    In Cell D1 change games[:64] to games[:20] and then to games[:40] , but keep the same late games. How many winners are right each time? Why must the late games stay the same? Does this method need a long season?    In words: even a perfect list of ratings would not predict every game. Name two things that decide a game and that are not in the matrix.   "
},
{
  "id": "rt-part-e-2",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-part-e-2",
  "type": "Paragraph (with a defined term)",
  "number": "",
  "title": "",
  "body": "home advantage "
},
{
  "id": "rt-q-e",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-q-e",
  "type": "Activity",
  "number": "6.7",
  "title": "",
  "body": "  The unknowns are now the ratings and . How does the matrix of the system change?    Two teams play each other twice. A wins by at home, and B wins by at home. Find , and , with . What do you learn from the two games?    Complete Cell E1 for the whole season. What is the home advantage? Compare the new ratings with the old ones, which are printed beside them.       The ratings did not change at all. To see why, find the dot product of the new column with the column of one team in . (Every team played games at home and away.)    Cell E2 compares the two least-squares errors. Explain why adding a column to a matrix can never make the least-squares error larger.      Your choice. Choose two teams. Use the ratings and to predict the margin of a game at the home of each. Does the predicted winner depend on the place?    In words: is the home advantage large enough to matter? Use a number from Cell E2.   "
},
{
  "id": "rt-q-finish",
  "level": "2",
  "url": "proj-ranking-teams.html#rt-q-finish",
  "type": "Activity",
  "number": "6.8",
  "title": "",
  "body": "  Run Cell F1. Which teams have the same place in both lists? Which team is placed much lower by its rating than by its wins?    Explain what must have happened in this team's games. Which result of Part C or Part A helps?    The conference wants to choose between the two lists for seeding its tournament. Write one paragraph of advice. Use a result from at least two of Parts A to E, and name one way in which a team could take advantage of a ranking by margins.   "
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
