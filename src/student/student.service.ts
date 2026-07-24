import { Injectable, NotAcceptableException } from '@nestjs/common';

@Injectable()
export class StudentService {
    private students = [
        { id: 1, name: "shahzaib", age: 10 },
        { id: 2, name: "Ali", age: 11 },
        { id: 3, name: "Hassan", age: 8 },
        { id: 4, name: "Saeed", age: 14 }
    ]

    getAllStudents() {
        return this.students;
    }

    getStudentById(id: number) {
        const student = this.students.find((s) => s.id === id)
        if (!student) throw new NotAcceptableException("Student Not Found...")
        return student
    }

    //POST
    createStudent(data: { name: string, age: number }) {
        const newStudent = {
            id: Date.now(),
            ...data,
        };
        this.students.push(newStudent);
        return newStudent
    }

    //PUT
    updateStudent(id: number, data: { name: string, age: number }) {
        const index = this.students.findIndex((s) => s.id === id)
        if (index === -1) throw new NotAcceptableException("Student Not Found...")

        this.students[index] = { id, ...data }
        return this.students[index]
    }

    //PATCH
    patchStudent(id: number, data: Partial<{ name: string, age: number }>) {
        const student = this.getStudentById(id)
        Object.assign(student, data)
        return student
    }

    //DELETE
    deleteStudent(id: number) {
        const index = this.students.findIndex((s) => s.id === id)
        if (index === -1) throw new NotAcceptableException("Student Not Found...")

        const deleted = this.students.splice(index, 1)
        return { message: "Student Deleted", student: deleted[0] }
    }
}
