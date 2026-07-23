const form = document.getElementById('form')
const firsname_input = document.getElementById('firstname-input')
const email_input = document.getElementById('email-input')
const password_input = document.getElementById('password-input')
const repeat_password_input = document.getElementById('repeat-password-input')
const error_message = document.getElementById('error-message')

form.addEventListener('submit', (e) => {
    // e.preventDefault()



if(firsname_input){
    // if we have a firstname input then we are in the signup
    errors = getSignupFormErrors(firsname_input.value, email_input.value, password_input.value, repeat_password_input.value)
}else{
    // if we don't have a firstname input then we are in the login
    errors = getLoginFormErrors(email_input.value, password_input.value)
}if(errors.length > 0){
    // if there are any errors
    e.preventDefault()
    error_message.innerText = errors.join('. ')
}
})

function getSignupFormErrors(firstname, email, password, repeatPassword){
    let errors = []


if(firstname === '' || firstname == null){
    errors.push('Firstname is required')
    firsname_input.parentElement.classList.add('incorrect')
}
if(email === '' || email == null){
    errors.push('Email is required')
    email_input.parentElement.classList.add('incorrect')
}
if(password === '' || password == null){
    errors.push('Password is required')
    password_input.parentElement.classList.add('incorrect')
}
if(password !== repeatPassword){
    errors.push('Password does not match')
    password_input.parentElement.classList.add('incorrect')
    repeat_password_input.parentElement.classList.add('incorrect')
}
if(password.length < 4){
    errors.push('too short')
    password_input.parentElement.classList.add('incorrect')
    repeat_password_input.parentElement.classList.add('incorrect')
}


return errors;
}
const allInputs = [firsname_input, email_input, password_input, repeat_password_input]

allInputs.forEach(input => {
    input.addEventListener('input', () => {
        if(input.parentElement.classList.contains('incorrect')){
            input.parentElement.classList.remove('incorrect')
            error_message.innerText = ''
        }
    })
})

