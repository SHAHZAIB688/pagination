import { Body, Controller, Post } from '@nestjs/common';
import { UppercasePipe } from 'src/common/pipes/uppercase/uppercase.pipe';

@Controller('myname')
export class MynameController {
    @Post()
    myName(@Body('name',new UppercasePipe()) name:string){
        return {message : `Recieved Name: ${name}`}
    }
}
