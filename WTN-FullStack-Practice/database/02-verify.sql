SELECT s.student_id,s.student_name,d.name AS department,s.marks FROM studentdb.students s
JOIN studentdb.departments d ON d.id=s.department_id ORDER BY s.marks DESC;
SELECT d.name,COUNT(*) AS students,ROUND(AVG(s.marks),2) AS average_marks
FROM studentdb.students s JOIN studentdb.departments d ON s.department_id=d.id GROUP BY d.name;
SELECT * FROM studentdb.students WHERE marks>80 ORDER BY student_name;
SELECT * FROM coursedb.courses;
SELECT * FROM marksdb.marks;
SELECT * FROM marksdb.notifications;
