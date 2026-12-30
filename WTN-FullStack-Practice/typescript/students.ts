interface Printable {
  summary(): string;
}
class Student implements Printable {
  constructor(
    public id: number,
    public name: string,
    public marks: number[],
  ) {}
  average(): number {
    let total = 0;
    for (const mark of this.marks) {
      if (mark < 0 || mark > 100) throw new RangeError('Check the marks');
      total += mark;
    }
    return this.marks.length ? total / this.marks.length : 0;
  }
  summary(): string {
    const average = this.average();
    return (
      this.id +
      ' · ' +
      this.name +
      ' · ' +
      average.toFixed(1) +
      ' · ' +
      (average >= 40 ? 'Pass' : 'Fail')
    );
  }
}
class EngineeringStudent extends Student {
  constructor(
    id: number,
    name: string,
    marks: number[],
    public department: string,
  ) {
    super(id, name, marks);
  }
  override summary(): string {
    return super.summary() + ' · ' + this.department;
  }
}
function display(items: Printable[]): void {
  for (const item of items) console.log(item.summary());
}
const students: Student[] = [
  new Student(1, 'Nila', [67, 71, 84]),
  new EngineeringStudent(2, 'Aarav', [31, 42, 39], 'CSE'),
];
display(students);
if (students[0].average() !== 74 || !students[1].summary().includes('Fail'))
  throw Error('Calculation failed');
