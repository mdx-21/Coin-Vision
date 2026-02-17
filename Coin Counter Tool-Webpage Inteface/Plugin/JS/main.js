// Design By
// - https://dribbble.com/shots/13992184-File-Uploader-Drag-Drop



//tooltip 

    
var myTooltip_Historique = new jBox('Tooltip', {
  attach: '.action',
  theme: 'TooltipDark',
  
  width: 185,
  position: {
    x: 'left',
    y: 'center'
  },
  outside: 'x',
  content: 'Historique',
  animation: 'move'
  });

  

  var myTooltip_How_t_use = new jBox('Tooltip', {
  attach: '#help-btn',
  theme: 'TooltipDark',
  width: 185,
  position: {
    x: 'left',
    y: 'center'
  },
  outside: 'x',
  
  content: 'How to use?',
  animation: 'move'
  });
      
      
  var myTooltip_V_Seg =new jBox('Tooltip', {
    attach: '.segmentation',
    theme: 'TooltipDark',
    width: 185,
    position: {
      x: 'left',
      y: 'center'
    },
    outside: 'x',
    
    content: 'Show Filter Effect',
    animation: 'move',
     
    });

    var myTooltip_restart = new jBox('Tooltip', {
      attach: '#restart-btn',
      theme: 'TooltipDark',
      width: 185,
      position: {
        x: 'left',
        y: 'center'
      },
      outside: 'x',
      
      content: 'Restart',
      animation: 'move'
      });


//end tooltip


$(function(){
  $('#dropZoon').on('drop', function(e) {
  e.preventDefault();
  $("#result").html('');
  const dataTransfer = e.originalEvent.dataTransfer;

  // Check for files in the drop event
  if (dataTransfer.items) {
      for (let i = 0; i < dataTransfer.items.length; i++) {
          if (dataTransfer.items[i].kind === 'file') {
              const file = dataTransfer.items[i].getAsFile();
              
              handleFile(file); // Process the file
              break; // Stop processing after the first file
          }
      }
  } else {
      // Fallback for older browsers
      const files = dataTransfer.files;
      if (files.length > 0) {
          alert('files.lenght : '+files.length)
          handleFile(files[0]); // Process the first file
      }
  }
});

function handleFile(file) {
  if (!file) {
      alert("No image loaded");
      return;
  }

  // Optionally, update the file input (but not typically necessary)
  const fileList = new DataTransfer();
  fileList.items.add(file);
  $('#fileInput')[0].files = fileList.files; // This will not work directly

}

});


// Select Upload-Area
const uploadArea = document.querySelector('#uploadArea')

// Select Drop-Zoon Area
const dropZoon = document.querySelector('#dropZoon');

// Loading Text
const loadingText = document.querySelector('#loadingText');

// Slect File Input 
const fileInput = document.querySelector('#fileInput');

// Select Preview Image
const previewImage = document.querySelector('#previewImage');

// File-Details Area
const fileDetails = document.querySelector('#fileDetails');

// Uploaded File
const uploadedFile = document.querySelector('#uploadedFile');

// Uploaded File Info
const uploadedFileInfo = document.querySelector('#uploadedFileInfo');

// Uploaded File  Name
const uploadedFileName = document.querySelector('.uploaded-file__name');

// Uploaded File Icon
const uploadedFileIconText = document.querySelector('.uploaded-file__icon-text');

// Uploaded File Counter
const uploadedFileCounter = document.querySelector('.uploaded-file__counter');

//prediction btn 
const predictMaskbtn = document.querySelector('#predictbtn')
// ToolTip Data
const toolTipData = document.querySelector('.upload-area__tooltip-data');

// Images Types
const imagesTypes = [
  "jpeg",
  "png",
  "jpg",
];

// Append Images Types Array Inisde Tooltip Data
toolTipData.innerHTML = [...imagesTypes].join(', .');

// When (drop-zoon) has (dragover) Event 
dropZoon.addEventListener('dragover', function (event) {
  // Prevent Default Behavior 
  event.preventDefault();

  // Add Class (drop-zoon--over) On (drop-zoon)
  dropZoon.classList.add('drop-zoon--over');
});

// When (drop-zoon) has (dragleave) Event 
dropZoon.addEventListener('dragleave', function (event) {
  // Remove Class (drop-zoon--over) from (drop-zoon)
  dropZoon.classList.remove('drop-zoon--over');
});

// When (drop-zoon) has (drop) Event 
dropZoon.addEventListener('drop', function (event) {
  // Prevent Default Behavior 
  event.preventDefault();

  // Remove Class (drop-zoon--over) from (drop-zoon)
  dropZoon.classList.remove('drop-zoon--over');

  // Select The Dropped File
  const file = event.dataTransfer.files[0];

  // Call Function uploadFile(), And Send To Her The Dropped File :)
  uploadFile(file);
});

// When (drop-zoon) has (click) Event 
dropZoon.addEventListener('click', function (event) {
  // Click The (fileInput)
  fileInput.click();
});

// When (fileInput) has (change) Event 
fileInput.addEventListener('change', function (event) {
  // Select The Chosen File
  const file = event.target.files[0];
  $("#result").html('');
  // Call Function uploadFile(), And Send To Her The Chosen File :)
  uploadFile(file);
});

// Upload File Function
function uploadFile(file) {
  // FileReader()
  const fileReader = new FileReader();
  // File Type 
  const fileType = file.type;
  // File Size 
  const fileSize = file.size;

  // If File Is Passed from the (File Validation) Function
  if (fileValidate(fileType, fileSize)) {
    // Add Class (drop-zoon--Uploaded) on (drop-zoon)
    dropZoon.classList.add('drop-zoon--Uploaded');

    // Show Loading-text
    loadingText.style.display = "block";
    // Hide Preview Image
    previewImage.style.display = 'none';

    // Remove Class (uploaded-file--open) From (uploadedFile)
    uploadedFile.classList.remove('uploaded-file--open');
    // Remove Class (uploaded-file__info--active) from (uploadedFileInfo)
    uploadedFileInfo.classList.remove('uploaded-file__info--active');

    // After File Reader Loaded 
    fileReader.addEventListener('load', function () {
      // After Half Second 
      setTimeout(function () {
        // Add Class (upload-area--open) On (uploadArea)
        uploadArea.classList.add('upload-area--open');

        // Hide Loading-text (please-wait) Element
        loadingText.style.display = "none";
        // Show Preview Image
        previewImage.style.display = 'block';

        //show prediction btn
        predictMaskbtn.style.display="inline-block"

        // Add Class (file-details--open) On (fileDetails)
        fileDetails.classList.add('file-details--open');
        // Add Class (uploaded-file--open) On (uploadedFile)
        uploadedFile.classList.add('uploaded-file--open');
        // Add Class (uploaded-file__info--active) On (uploadedFileInfo)
        uploadedFileInfo.classList.add('uploaded-file__info--active');
      }, 500); // 0.5s

      // Add The (fileReader) Result Inside (previewImage) Source
      previewImage.setAttribute('src', fileReader.result);

      // Add File Name Inside Uploaded File Name
      uploadedFileName.innerHTML = file.name;

      // Call Function progressMove();
      progressMove();
    });

    // Read (file) As Data Url 
    fileReader.readAsDataURL(file);
  } else { // Else

    this; // (this) Represent The fileValidate(fileType, fileSize) Function

  };
};

// Progress Counter Increase Function
function progressMove() {
  // Counter Start
  let counter = 0;

  // After 600ms 
  setTimeout(() => {
    // Every 100ms
    let counterIncrease = setInterval(() => {
      // If (counter) is equle 100 
      if (counter === 100) {
        // Stop (Counter Increase)
        clearInterval(counterIncrease);
      } else { // Else
        // plus 10 on counter
        counter = counter + 10;
        // add (counter) vlaue inisde (uploadedFileCounter)
        uploadedFileCounter.innerHTML = `${counter}%`
      }
    }, 100);
  }, 600);
};


// Simple File Validate Function
function fileValidate(fileType, fileSize) {
  // File Type Validation
  let isImage = imagesTypes.filter((type) => fileType.indexOf(`image/${type}`) !== -1);

  // If The Uploaded File Type Is 'jpeg'
  if (isImage[0] === 'jpeg') {
    // Add Inisde (uploadedFileIconText) The (jpg) Value
    uploadedFileIconText.innerHTML = 'jpg';
  } else { // else
    // Add Inisde (uploadedFileIconText) The Uploaded File Type 
    uploadedFileIconText.innerHTML = isImage[0];
  };

  // If The Uploaded File Is An Image
  if (isImage.length !== 0) {
    // Check, If File Size Is 5MB or Less
    if (fileSize <= 5000000) { // 5MB :)
      return true;
    } else { // Else File Size
      return alert('Please Your File Should be 5 Megabytes or Less');
    };
  } else { // Else File Type 
    return alert('Please make sure to upload An Image File Type');
  };
};

// :)

$coin_data=0
$P_imgs=0
$(function(){
  $('#predictbtn').on('click', function() {
      $("#result").html('');
      $('#predictbtn').hide();
      $("#dropZoon").css("pointer-events","none");
      $("#result").html('<div class="loading"><div class="loading-bar loading-1"></div><div class="loading-bar loading-2"></div>'+
'<div class="loading-bar loading-3"></div><div class="loading-bar loading-4"></div><div class="loading-bar loading-5"></div></div>')
      let formData = new FormData();
      
      let imageFile = $('#fileInput')[0].files[0];  // Get uploaded image
     
      formData.append('image', imageFile);


          $.ajax({
          url: 'http://127.0.0.1:8000/Count-Coins',  // Flask URL
          type: 'POST',
          data: formData,
          processData: false,
          contentType: false,
          success: function(response) {
              //$('#result').text('Prediction: ' + response.result+' with Proba: '+response.Proba);
              //$("#result .Mask_Proba").show();
              RS=response.result;
              $coin_data=response.Coin_Data;
              $P_imgs=response.process_imgs;
              
              rlt_to_show='<span class="Final-decision">Nombre of Coins detected: '+'<span class="Final-decision-val fw-700';
              if(RS>0){
                  rlt_to_show+=' Green';
                  
                  
              }else{
                  rlt_to_show+=' Red';
              }
              rlt_to_show+='">'+RS+'</span></span>';
              rlt_to_show+="<span class='generate-report'>Generate a report ? <i class='fa-solid fa-file-lines' id='save-report'></i></span>"
              setTimeout(() => {
                  $("#result").html(rlt_to_show);
                  $(".action.segmentation").show();
                  $("#restart-btn").css("display","inline-flex");
                  //generate segmenattion images !
                  
        var container = $('.Show-Images'); // Container to display images
        
        // Loop through each base64 image and append it to the container
        $P_imgs.forEach(function(imgData) {
            var imgTag = $('<img>').attr('src', 'data:image/png;base64,' + imgData.image);
            var imageName = $('<p>').text(imgData.name); // Add the image name
            // Append image name and image tag to the container
            var imageWrapper = $('<div class="image-wrapper"></div>');
            imageWrapper.append(imageName).append(imgTag);
            container.append(imageWrapper);
        });
                  
              },3500);
             
          },
          error: function(err) {
              console.error('Error in prediction:', err);
          }
      });
      
      
  });
});




$(function(){
  $('body').on("click","#save-report",function () {
      // Text content of the file
      if ($coin_data!=0){
      const fileContent = $coin_data;

      // Create a Blob object with the file content
      const blob = new Blob([fileContent], { type: 'text/plain' });
      
        // Create a temporary <a> element to trigger the download
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'Report.txt'; // File name to be saved as

        // Append the link to the body, click it, and remove it
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      
  });
});

$(function(){
$("body").on("click",".action.segmentation",function(){
  $("#Show-Seg-Modal").modal("show");
});
});

$(function(){
$("body").on("click","#restart-btn",function(){
  location.reload(); // Reloads the current page
});
});
