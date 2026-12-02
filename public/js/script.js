let authorLinks = document.querySelectorAll(".author-link");

for (item of authorLinks) {
    item.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo(){
    try{
        var myModal = new bootstrap.Modal(document.getElementById('authorModal'));
        myModal.show();
        let url = `/api/author/${this.id}`;
        let response = await fetch(url);
        let data = await response.json();
        let authorInfo = document.querySelector("#authorInfo");
        authorInfo.innerHTML = `<h1 class="text-primary">${data[0].firstName} ${data[0].lastName}</h1>`;
        authorInfo.innerHTML += `<img src="${data[0].portrait}" width="200">`;
        authorInfo.innerHTML += `<ul class="undecorated-list">
            <li><span class="list-label">Years active: </span>${new Date(data[0].dob).getFullYear()} - ${new Date(data[0].dod).getFullYear()}</li>
            <li><span class="list-label">Sex: </span>${data[0].sex}</li>
            <li><span class="list-label">Country: </span>${data[0].country}</li>
        </ul>`;
        authorInfo.innerHTML += `<p>${data[0].biography}</p>`;
    } catch(err){
        console.log(err);
    }
}